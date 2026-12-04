import { Injectable } from '@angular/core';
import { onValue, ref } from 'firebase/database';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { db } from '../../firebase';
import { loadTurn, loadTurnSuccess } from './turn.actions';

@Injectable()
export class TurnEffects {
  loadTurn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTurn),
      switchMap(({ gameId }) => {
        return new Observable<any>((observer) => {
          onValue(ref(db, `games/${gameId}/current`), (snapshot) => {
            const data = snapshot.val();
            observer.next(loadTurnSuccess({ data }));
          });
        });
      }),
    ),
  );

  constructor(private actions$: Actions) {}
}
