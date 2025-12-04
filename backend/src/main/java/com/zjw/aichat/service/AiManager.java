package com.zjw.aichat.service;

import com.volcengine.ark.runtime.model.bot.completion.chat.BotChatCompletionRequest;
import com.volcengine.ark.runtime.model.bot.completion.chat.BotChatCompletionResult;
import com.volcengine.ark.runtime.model.completion.chat.ChatMessage;
import com.volcengine.ark.runtime.model.completion.chat.ChatMessageRole;
import com.volcengine.ark.runtime.service.ArkService;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.List;

@Service
public class AiManager {

    @Resource
    private ArkService service;
    public String doChat(String systemPrompy, String userPrompt) {
        final List<ChatMessage> messages = new ArrayList<>();
        final ChatMessage systemMessage = ChatMessage.builder().role(ChatMessageRole.SYSTEM).content(systemPrompy).build();
        final ChatMessage userMessage = ChatMessage.builder().role(ChatMessageRole.USER).content(userPrompt).build();
        messages.add(systemMessage);
        messages.add(userMessage);
        return doChat(messages);

//        BotChatCompletionRequest chatCompletionRequest = BotChatCompletionRequest.builder()
//                .botId("bot-20251201125733-2kjsf")
//                .messages(messages)
//                .build();
//
//        BotChatCompletionResult chatCompletionResult = service.createBotChatCompletion(chatCompletionRequest);

//        chatCompletionResult.getChoices().forEach(choice
//        -> System.out.println(choice.getMessage().getContent()));
        // the references example
//        if (chatCompletionResult.getReferences() != null) {
//            chatCompletionResult.getReferences().forEach(ref -> System.out.println(ref.getUrl()));
//        }

//        service.shutdownExecutor();
//        if(chatCompletionResult.getChoices() != null && !chatCompletionResult.getChoices().isEmpty()) {
//
//            return (String)chatCompletionResult.getChoices().get(0).getMessage().getContent();
//        }
//        return "no ai response";

    }
    public String doChat(List<ChatMessage> messages) {
        BotChatCompletionRequest chatCompletionRequest = BotChatCompletionRequest.builder()
                .botId("bot-20251201125733-2kjsf")
                .messages(messages)
                .build();

        BotChatCompletionResult chatCompletionResult =  service.createBotChatCompletion(chatCompletionRequest);
        if(chatCompletionResult.getChoices() == null || chatCompletionResult.getChoices().isEmpty()) {
            throw new RuntimeException("AI没有返回结果");
        }
        return (String)chatCompletionResult.getChoices().get(0).getMessage().getContent();
    }


}
