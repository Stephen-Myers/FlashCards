import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { StorageProvider, Deck, Card } from "@flashcards/core";
import { defaultIdGenerator } from "@flashcards/core";

export const StorageProviderContext = React.createContext<StorageProvider | null>(null);

export function useStorage(): StorageProvider {
  const ctx = React.useContext(StorageProviderContext);
  if (!ctx) {
    throw new Error("StorageProviderContext not available");
  }
  return ctx;
}

function decksKey(userId: string): string {
  return `flashcards:users:${userId}:decks`;
}

function cardsKey(userId: string): string {
  return `flashcards:users:${userId}:cards`;
}

async function loadMap<T>(key: string): Promise<Map<string, T>> {
  const json = await AsyncStorage.getItem(key);
  if (!json) return new Map();
  const obj = JSON.parse(json) as Record<string, T>;
  return new Map(Object.entries(obj));
}

async function saveMap<T>(key: string, map: Map<string, T>): Promise<void> {
  const obj: Record<string, T> = {};
  for (const [k, v] of map.entries()) {
    obj[k] = v;
  }
  await AsyncStorage.setItem(key, JSON.stringify(obj));
}

/** Per-user local storage. Each Firebase uid gets an empty deck/card set until they create content. */
export function createAsyncStorageProvider(userId: string): StorageProvider {
  const DECKS_KEY = decksKey(userId);
  const CARDS_KEY = cardsKey(userId);

  return {
    decks: {
      async getAllDecks(): Promise<Deck[]> {
        const map = await loadMap<Deck>(DECKS_KEY);
        return Array.from(map.values());
      },
      async getDeck(id: string): Promise<Deck | undefined> {
        const map = await loadMap<Deck>(DECKS_KEY);
        return map.get(id);
      },
      async saveDeck(deck: Deck): Promise<void> {
        const map = await loadMap<Deck>(DECKS_KEY);
        const now = new Date().toISOString();
        const id = deck.id || defaultIdGenerator();
        const existing = map.get(id);
        const toSave: Deck = {
          ...existing,
          ...deck,
          id,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now
        };
        map.set(id, toSave);
        await saveMap(DECKS_KEY, map);
      },
      async deleteDeck(id: string): Promise<void> {
        const deckMap = await loadMap<Deck>(DECKS_KEY);
        deckMap.delete(id);
        await saveMap(DECKS_KEY, deckMap);
        const cardMap = await loadMap<Card>(CARDS_KEY);
        for (const [cardId, card] of cardMap.entries()) {
          if (card.deckId === id) cardMap.delete(cardId);
        }
        await saveMap(CARDS_KEY, cardMap);
      }
    },
    cards: {
      async getCardsForDeck(deckId: string): Promise<Card[]> {
        const map = await loadMap<Card>(CARDS_KEY);
        return Array.from(map.values()).filter((c) => c.deckId === deckId);
      },
      async getCard(id: string): Promise<Card | undefined> {
        const map = await loadMap<Card>(CARDS_KEY);
        return map.get(id);
      },
      async saveCard(card: Card): Promise<void> {
        const map = await loadMap<Card>(CARDS_KEY);
        const now = new Date().toISOString();
        const id = card.id || defaultIdGenerator();
        const existing = map.get(id);
        const toSave: Card = {
          ...existing,
          ...card,
          id,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now
        };
        map.set(id, toSave);
        await saveMap(CARDS_KEY, map);
      },
      async deleteCard(id: string): Promise<void> {
        const map = await loadMap<Card>(CARDS_KEY);
        map.delete(id);
        await saveMap(CARDS_KEY, map);
      }
    }
  };
}
