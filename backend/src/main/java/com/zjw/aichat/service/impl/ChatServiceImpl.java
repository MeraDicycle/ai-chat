package com.zjw.aichat.service.impl;

import com.volcengine.ark.runtime.model.completion.chat.ChatMessage;
import com.volcengine.ark.runtime.model.completion.chat.ChatMessageRole;
import com.zjw.aichat.model.ChatRoom;
import com.zjw.aichat.service.AiManager;
import com.zjw.aichat.service.ChatService;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.*;


@Service
public class ChatServiceImpl implements ChatService {

    @Resource
    private AiManager aiManager;

    //存储历史对话；
    //每次对话需要添加对话；
    final Map<Long, List<ChatMessage>> chatHistories = new HashMap<>();


    @Override
    public String doChat(long roomId, String userPrompt) {

        //1、准好好消息列表；
        List<ChatMessage> messages = new ArrayList<>();
//        final ChatMessage systemMessage = ChatMessage.builder().role(ChatMessageRole.SYSTEM).content(systemPrompt).build();
        final ChatMessage userMessage = ChatMessage.builder().role(ChatMessageRole.USER).content(userPrompt).build();

        if(!chatHistories.containsKey(roomId) && userPrompt.equals("开始")) {
            chatHistories.put(roomId, messages);
//            messages.add(systemMessage);
        }else{
            messages = chatHistories.get(roomId);
        }
        messages.add(userMessage);

        //2、调用ai;
        String answer = aiManager.doChat(messages);
        final  ChatMessage answerMessage = ChatMessage.builder().role(ChatMessageRole.ASSISTANT).content(answer).build();
        messages.add(answerMessage);

        if(answer.contains("游戏结束")){
            chatHistories.remove(roomId);
        }

        //3、返回消息；
        return answer;
    }

    @Override
    public List<ChatRoom> getChatRoomList() {
        List<ChatRoom> chatRoomList = new ArrayList<>();
        for(Map.Entry<Long, List<ChatMessage>> entry : chatHistories.entrySet()){
            ChatRoom chatRoom = new ChatRoom();
            chatRoom.setRoomId(entry.getKey());
            List<ChatMessage> messages = entry.getValue();
            chatRoom.setChatMessageList(messages);
            chatRoomList.add(chatRoom);
        }
        return chatRoomList;
    }
}
