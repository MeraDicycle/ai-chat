export interface ChatRoom {
  id: number;
  created_at: string;
  status: 'active' | 'ended';
}

export interface ChatMessage {
  id: string;
  room_id: number;
  role: 'user' | 'ai';
  content: string;
  created_at: string;
}
