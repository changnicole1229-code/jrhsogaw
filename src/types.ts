/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Cat {
  id: string;
  name: string;
  breed: string;
  age: string; // e.g. "3 歲", "6 個月"
  gender: '公' | '母';
  story: string;
  description: string;
  image: string;
  status: '待領養' | '領養審核中' | '已被領養';
  likes: number;
}

export interface AdoptionInquiry {
  id: string;
  catId: string;
  catName: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  reason: string;
  status: '待審核' | '已核准' | '已婉拒';
  createdAt: string;
}

export interface GuestbookMessage {
  id: string;
  name: string;
  email: string;
  content: string;
  createdAt: string;
}
