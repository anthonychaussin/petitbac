import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { onChildAdded, onChildChanged, onChildRemoved, ref } from 'firebase/database';
import { Observable, ReplaySubject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { db } from '../../firebase';
import { Player } from '../../Models/Player';
import { loadPlayers, loadPlayersSuccess } from './player.actions';

@Injectable()
export class PlayerEffects {
  loadPlayers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadPlayers),
      switchMap(({ gameId }) => {
        const syncPlayerList = new Map<string, Player>();
        const playerList = new ReplaySubject<Player[]>(1);
        const playerRef = ref(db, `games/${gameId}/players`);

        onChildAdded(playerRef, (data) => {
          const player = new Player(data.key!, data.val());
          syncPlayerList.set(player.uid, player);
          playerList.next(Array.from(syncPlayerList.values()));
        });

        onChildChanged(playerRef, (data) => {
          const player = new Player(data.key!, data.val());
          syncPlayerList.set(player.uid, player);
          playerList.next(Array.from(syncPlayerList.values()));
        });

        onChildRemoved(playerRef, (data) => {
          const player = new Player(data.key!, data.val());
          if (syncPlayerList.has(player.uid)) {
            syncPlayerList.delete(player.uid);
            playerList.next(Array.from(syncPlayerList.values()));
          }
        });

        return new Observable<any>((observer) => {
          playerList.asObservable().subscribe((players) => {
            if (players.length > 0) {
              observer.next(loadPlayersSuccess({ data: players }));
            }
          });
        });
      }),
    ),
  );

  constructor(private actions$: Actions) {}
}
