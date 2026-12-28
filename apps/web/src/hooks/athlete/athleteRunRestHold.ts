/**
 * athleteRunRestHold.ts — El retomar no avanza el paso mientras corre el descanso.
 * Contexto: useAthleteRunRestFlow marca el hold; useAthleteRunProgressResume lo consulta.
 * Notas: un remount pierde el overlay; entonces el hold queda en false y el paso ya guardado puede avanzar.
 */

let restHold = false;

export function setAthleteRunRestHold(next: boolean): void {
    restHold = next;
}

export function isAthleteRunRestHold(): boolean {
    return restHold;
}
