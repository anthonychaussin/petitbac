import { Injectable } from '@angular/core';
import { ref, update } from 'firebase/database';
import { db } from '../firebase';

@Injectable({ providedIn: 'root' })
export class AnswerService {
  async submitAnswersToPlayerNode(gameId: string, uid: string, answers: Record<string, string>) {
    await update(ref(db, `games/${gameId}/players/${uid}`), { answers: answers, done: true });
  }

  async resetAnswerToPlayerNode(gameId: string, uid: string, answers: Map<string, string>) {
    await update(ref(db, `games/${gameId}/players/${uid}`), { answers: answers, done: false });
  }
}
