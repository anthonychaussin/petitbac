import { Injectable } from '@angular/core';
import { onValue, ref } from 'firebase/database';
import { doc, getDoc } from 'firebase/firestore';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { db, firestore } from '../../firebase';
import {
  loadGameParams,
  loadGameParamsFailure,
  loadGameParamsSuccess,
  loadGameStatus,
  loadGameStatusSuccess,
} from './game.actions';

@Injectable()
export class GameEffects {
  loadGameParams$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadGameParams),
      switchMap(({ gameId }) =>
        getDoc(doc(firestore, 'parties', gameId))
          .then((snapshot) => {
            if (snapshot.exists()) {
              return loadGameParamsSuccess({ params: snapshot.data() });
            } else {
              throw new Error('Partie non trouvée');
            }
          })
          .catch((error) => loadGameParamsFailure({ error })),
      ),
    ),
  );

  loadGameStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadGameStatus),
      switchMap(
        ({ gameId }) =>
          new Observable<any>((observer) =>
            onValue(ref(db, 'games/' + gameId + '/status'), (snapshot) =>
              observer.next(loadGameStatusSuccess({ status: snapshot.val() })),
            ),
          ),
      ),
    ),
  );

  constructor(
    private actions$: Actions,
    private store: Store,
  ) {}
}
