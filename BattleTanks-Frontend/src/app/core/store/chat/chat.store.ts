import { computed, inject, Injectable } from "@angular/core";
import { ChatMessage } from "../../models/chat-message.model";
import { patchState, signalStore, withComputed, withMethods, withState } from "@ngrx/signals";
import { rxMethod } from "@ngrx/signals/rxjs-interop";
import { ChatService } from "../../services/chat/chat.service";
import { pipe, tap } from "rxjs";

interface ChatState {
  messages: ChatMessage[];
  currentTopic: string;
  availableTopics: string[];
  connectionStatus: 'disconnected' | 'connecting' | 'connected';
}

const initialState: ChatState = {
  messages: [],
  currentTopic: 'chat/general',
  availableTopics: ['chat/general'],
  connectionStatus: 'disconnected'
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
            patchState(store, { messages: [...store.messages(), message] });
        },
        
        clearMessages() {
            patchState(store, { messages: [] });
        },
    }))
)
