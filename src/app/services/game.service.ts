import { inject, Injectable } from '@angular/core';
import { ref, update } from 'firebase/database';
import { addDoc, collection, doc, getDoc } from 'firebase/firestore';
import { db, firestore } from '../firebase';
import { PlayerService } from './player.service';

@Injectable({ providedIn: 'root' })
export class GameService {
  private playerService: PlayerService = inject(PlayerService);

  async createGame(
    theme: string,
    categories: string[],
    allowedLetters: string[],
    turns: number,
    timer: number,
    hostId: string,
  ): Promise<string> {
    const game = {
      theme,
      categories,
      hostId,
      allowedLetters,
      turns,
      timer,
      createdAt: new Date(),
    };
    const docRef = await addDoc(collection(firestore, 'parties'), game);
    this.playerService.addPlayerToGame(docRef.id, '', hostId, hostId);
    return docRef.id;
  }

  async startGame(gameId: string, actuelTurn: any, timer: number) {
    return await this.nextTurn(gameId, 0, actuelTurn, timer);
  }

  async restartGame(gameId: string) {
    return await update(ref(db), {
      [`games/${gameId}/status`]: 'waiting',
    });
  }

  async startTimer(gameId: string, timeLeft: number) {
    const interval = setInterval(async () => {
      timeLeft--;
      if (timeLeft >= 0) {
        await update(ref(db, `games/${gameId}/current`), { timer: timeLeft });
      } else {
        clearInterval(interval);
        await update(ref(db, `games/${gameId}`), { status: 'validation' });
      }
    }, 1000);
  }

  async nextTurn(gameId: string, id: number, turn: any, timer: number): Promise<void> {
    const letters: string[] =
      (await getDoc(doc(firestore, 'parties', gameId))).data()?.['allowedLetters'] || [];
    let letter = turn.letter;
    while (letter === turn.letter) {
      letter = letters[Math.floor(Math.random() * letters.length)];
    }
    update(ref(db, `games/${gameId}`), {
      current: {
        letter,
        id,
        timer,
      },
      status: 'started',
    }).then(() => this.startTimer(gameId, timer));
  }

  async endGame(gameId: string): Promise<void> {
    return await update(ref(db), {
      [`games/${gameId}/status`]: 'terminated',
      [`games/${gameId}/current`]: null,
    });
  }
}
