/*
  # 创建AI脑筋急转弯游戏数据表

  1. 新建表
    - `chat_rooms` - 存储聊天房间信息
      - `id` (bigint, 主键) - 房间ID
      - `created_at` (timestamptz) - 创建时间
      - `status` (text) - 房间状态 (active/ended)
    
    - `chat_messages` - 存储聊天消息
      - `id` (uuid, 主键) - 消息ID
      - `room_id` (bigint, 外键) - 关联的房间ID
      - `role` (text) - 消息角色 (user/ai)
      - `content` (text) - 消息内容
      - `created_at` (timestamptz) - 创建时间

  2. 安全性
    - 所有表启用RLS
    - 允许所有人读取数据（因为是简单的游戏应用）
    - 允许所有人插入数据
*/

CREATE TABLE IF NOT EXISTS chat_rooms (
  id bigint PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  status text DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id bigint REFERENCES chat_rooms(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'ai')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all to read chat rooms"
  ON chat_rooms FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all to insert chat rooms"
  ON chat_rooms FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow all to update chat rooms"
  ON chat_rooms FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all to read chat messages"
  ON chat_messages FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow all to insert chat messages"
  ON chat_messages FOR INSERT
  TO public
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room_id ON chat_messages(room_id);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_created_at ON chat_rooms(created_at DESC);