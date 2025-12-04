import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, Send, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ChatRoom, ChatMessage } from '../types';

export default function ChatPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isGameEnded, setIsGameEnded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [historyRooms, setHistoryRooms] = useState<ChatRoom[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (roomId) {
      loadChatHistory();
      createRoom();
    }
    loadHistoryRooms();
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadHistoryRooms = async () => {
    const { data, error } = await supabase
      .from('chat_rooms')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (!error && data) {
      setHistoryRooms(data);
    }
  };

  const createRoom = async () => {
    if (!roomId) return;

    const { error } = await supabase
      .from('chat_rooms')
      .upsert({ id: parseInt(roomId), status: 'active' }, { onConflict: 'id' });

    if (error) {
      console.error('Error creating room:', error);
    }
  };

  const loadChatHistory = async () => {
    if (!roomId) return;

    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('room_id', parseInt(roomId))
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
      if (data.length > 0) {
        setIsGameStarted(true);
      }
      const lastMessage = data[data.length - 1];
      if (lastMessage?.content.includes('游戏已结束')) {
        setIsGameEnded(true);
      }
    }
  };

  const saveMessage = async (role: 'user' | 'ai', content: string) => {
    if (!roomId) return;

    await supabase.from('chat_messages').insert({
      room_id: parseInt(roomId),
      role,
      content,
    });
  };

  const handleStartGame = async () => {
    if (!roomId || isGameStarted) return;

    setIsLoading(true);
    try {
      await saveMessage('user', '开始');

      const response = await fetch(`http://localhost:8080/${roomId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          userPrompt: '开始',
        }),
      });

      const aiResponse = await response.text();

      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), room_id: parseInt(roomId), role: 'user', content: '开始', created_at: new Date().toISOString() },
        { id: crypto.randomUUID(), room_id: parseInt(roomId), role: 'ai', content: aiResponse, created_at: new Date().toISOString() },
      ]);

      await saveMessage('ai', aiResponse);
      setIsGameStarted(true);

      if (aiResponse.includes('游戏已结束')) {
        setIsGameEnded(true);
        await updateRoomStatus('ended');
      }
    } catch (error) {
      console.error('Error starting game:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !roomId || isGameEnded || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setIsLoading(true);

    try {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), room_id: parseInt(roomId), role: 'user', content: userMessage, created_at: new Date().toISOString() },
      ]);

      await saveMessage('user', userMessage);

      const response = await fetch(`http://localhost:8080/${roomId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          userPrompt: userMessage,
        }),
      });

      const aiResponse = await response.text();

      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), room_id: parseInt(roomId), role: 'ai', content: aiResponse, created_at: new Date().toISOString() },
      ]);

      await saveMessage('ai', aiResponse);

      if (aiResponse.includes('游戏已结束')) {
        setIsGameEnded(true);
        await updateRoomStatus('ended');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateRoomStatus = async (status: 'active' | 'ended') => {
    if (!roomId) return;

    await supabase
      .from('chat_rooms')
      .update({ status })
      .eq('id', parseInt(roomId));
  };

  const handleEndGame = async () => {
    if (!roomId || isGameEnded) return;

    setIsGameEnded(true);
    await updateRoomStatus('ended');
  };

  const handleLoadHistoryRoom = async (historyRoomId: number) => {
    navigate(`/chat/${historyRoomId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="w-64 bg-white border-r border-gray-300 p-4">
        <h2 className="text-xl font-bold text-gray-800 mb-4">历史对话</h2>
        <div className="space-y-2">
          {historyRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => handleLoadHistoryRoom(room.id)}
              className={`w-full px-4 py-3 text-left border-2 border-gray-800 rounded hover:bg-gray-100 transition-colors ${
                room.id === parseInt(roomId || '0') ? 'bg-gray-100' : 'bg-white'
              }`}
            >
              <div className="font-medium text-gray-800">对话 {room.id}</div>
              <div className="text-xs text-gray-500 mt-1">
                {new Date(room.created_at).toLocaleString('zh-CN')}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-300 px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-800">AI 脑筋急转弯</h1>
          <p className="text-sm text-gray-500 mt-1">房间号: {roomId}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-3 ${
                  message.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'ai'
                      ? 'bg-blue-100'
                      : 'bg-green-100'
                  }`}
                >
                  {message.role === 'ai' ? (
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                  ) : (
                    <User className="w-5 h-5 text-green-600" />
                  )}
                </div>
                <div
                  className={`max-w-md px-6 py-4 rounded-3xl border-2 ${
                    message.role === 'ai'
                      ? 'bg-white border-gray-800'
                      : 'bg-white border-gray-800'
                  }`}
                >
                  <p className="text-gray-800 whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="bg-white border-t border-gray-300 px-8 py-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-3 mb-4">
              <button
                onClick={handleStartGame}
                disabled={isGameStarted || isLoading}
                className="px-6 py-2 text-gray-700 bg-white border-2 border-gray-800 rounded-full hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                开始游戏
              </button>
              <button
                onClick={handleEndGame}
                disabled={isGameEnded || !isGameStarted || isLoading}
                className="px-6 py-2 text-gray-700 bg-white border-2 border-gray-800 rounded-full hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                结束游戏
              </button>
            </div>

            <div className="flex gap-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="请输入内容"
                disabled={isGameEnded || isLoading}
                className="flex-1 px-6 py-4 border-2 border-gray-800 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isGameEnded || isLoading}
                className="px-8 py-4 bg-white border-2 border-gray-800 rounded-full hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5 text-gray-700" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
