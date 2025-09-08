import { computed, inject, Injectable } from "@angular/core";
import { ChatMessage } from "../../models/chat-message.model";
import { patchState, signalStore, withComputed, withMethods, withState } from "@ngrx/signals";

interface ChatState {
  messages: ChatMessage[];
  currentTopic: string;
  availableTopics: string[];
}

const initialState: ChatState = {
  messages: [],
  currentTopic: 'chat/general',
  availableTopics: ['chat/general'],
};

export const ChatStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withComputed(({ messages, currentTopic }) => ({
        filteredMessages: computed( () => messages().filter(msg => msg.topic === currentTopic()))
    })),
    withMethods((store) => ({
        setCurrentTopic(topic: string) {
            if (!store.availableTopics().includes(topic)) {
                patchState(store, {
                    availableTopics: [...store.availableTopics(), topic]
                });
            }
            patchState(store, { currentTopic: topic });
        },
    
        addMessage(message: ChatMessage) {
            const existingMessage = store.messages().find(m => 
                m.topic === message.topic && 
                m.message === message.message && 
                m.sender === message.sender &&
                Math.abs(m.timestamp.getTime() - message.timestamp.getTime()) < 1000
            );

            if (!existingMessage) {
                patchState(store, { messages: [...store.messages(), message] });
            }
        },
        
        clearMessages() {
            patchState(store, { messages: [] });
        },
    }))
)
