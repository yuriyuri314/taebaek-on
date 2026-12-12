'use client';

import { useEffect, useMemo, useState } from 'react';
import { LISTINGS } from '@/lib/data';

// ---------- 저장소 (이 기기 브라우저에만 저장, 시연용) ----------
function safeGet(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function safeSet(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const local = {
  get: (k, f) => (typeof window === 'undefined' ? f : safeGet(window.localStorage, k, f)),
  set: (k, v) => typeof window !== 'undefined' && safeSet(window.localStorage, k, v),
};
export const session = {
  get: (k, f) => (typeof window === 'undefined' ? f : safeGet(window.sessionStorage, k, f)),
  set: (k, v) => typeof window !== 'undefined' && safeSet(window.sessionStorage, k, v),
};

export function toggleFavorite(id) {
  const favs = local.get('favorites', []);
  const next = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];
  local.set('favorites', next);
  return next;
}

export function addRecent(id) {
  const rec = local.get('recent', []).filter(r => r !== id);
  local.set('recent', [id, ...rec].slice(0, 10));
}

export function myListings() {
  return local.get('myListings', []);
}

// 내가 등록한 공간 저장 (사진 때문에 용량이 크면 오래된 것부터 정리)
export function saveMyListing(item) {
  let list = [item, ...myListings().filter(l => l.id !== item.id)];
  while (list.length && !local.set('myListings', list)) {
    if (list.length === 1) return false;
    list = list.slice(0, -1);
  }
  return true;
}
export function removeMyListing(id) {
  local.set('myListings', myListings().filter(l => l.id !== id));
}

// 시연 매물 + 내가 등록한 공간 (내 공간이 맨 앞)
export function useAllListings() {
  const [mine, setMine] = useState([]);
  useEffect(() => { setMine(myListings()); }, []);
  return useMemo(() => [...mine, ...LISTINGS], [mine]);
}
export function findListing(id) {
  return LISTINGS.find(l => l.id === id) || myListings().find(l => l.id === id) || null;
}

// ---------- 저장한 리포트 / 방문 신청 / 연락한 매물 (이 기기에만 저장) ----------
export function savedReports() { return local.get('savedReports', []); }
export function saveReport(item) {
  let list = [item, ...savedReports().filter(r => r.key !== item.key)].slice(0, 20);
  while (list.length && !local.set('savedReports', list)) list = list.slice(0, -1);
}
export function removeReport(key) { local.set('savedReports', savedReports().filter(r => r.key !== key)); }

export function visits() { return local.get('visits', []); }
export function saveVisit(v) { local.set('visits', [v, ...visits()]); }
export function cancelVisit(id) { local.set('visits', visits().map(v => (v.id === id ? { ...v, status: 'canceled' } : v))); }

export function contacts() { return local.get('contacts', []); }
export function addContact(c) { local.set('contacts', [c, ...contacts()].slice(0, 30)); }

// ---------- 이미지 줄이기 (전송 크기 제한을 지키기 위해) ----------
export function resizeImage(file, maxSize = 1024, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('이미지 파일을 선택해 주세요.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      URL.revokeObjectURL(url);
      resolve({ dataUrl, data: dataUrl.split(',')[1], mimeType: 'image/jpeg' });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이 사진은 열 수 없어요. 다른 사진을 선택해 주세요.'));
    };
    img.src = url;
  });
}

// 저장용 작은 썸네일
export function thumbFromDataUrl(dataUrl, maxSize = 480) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

// ---------- AI 서버 호출 ----------
export async function callAI(payload) {
  const send = () => fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  let res;
  try {
    res = await send();
    // 구글 AI가 잠깐 붐빌 때(503)는 잠시 후 한 번 더 자동으로 시도
    if (res.status === 503) {
      await new Promise(r => setTimeout(r, 1500));
      res = await send();
    }
  } catch {
    throw new Error('네트워크 연결을 확인해 주세요.');
  }
  let data = {};
  try {
    data = await res.json();
  } catch {
    // 응답이 JSON이 아닐 때 (예: 413 요청 크기 초과)
  }
  if (!res.ok) {
    if (res.status === 413) throw new Error('사진 용량이 너무 커요. 사진 수를 줄여 주세요.');
    throw new Error(data.error || 'AI 분석에 실패했어요. 잠시 후 다시 시도해 주세요.');
  }
  return data;
}
