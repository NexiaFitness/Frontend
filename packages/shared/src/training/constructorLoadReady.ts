/**
 * constructorLoadReady.ts — Cuándo el constructor ya conoce el volumen con el que calcular las series.
 *
 * Contexto: al abrir, el formulario arranca en 5 y el bloque puede pedir otro nivel. Calcular antes
 * enseña un objetivo que no es el de ese día.
 * Notas de mantenimiento: si el entrenador ha tocado la carga, vale la del formulario. En edición,
 * la foto guardada vale mientras no cambie la fecha. Se espera a que falte un dato (sesión o
 * recomendaciones) o a que el formulario reciba esa carga: si se calculara en cuanto acaba la
 * carga, un instante se usaría el 5 de arranque o la carga del día anterior.
 *
 * @author Frontend Team
 * @since 14.0.14
 */

export function constructorLoadReady(input: {
    loadLoading: boolean;
    loadTouched: boolean;
    formVolume: number;
    formIntensity: number;
    prefillVolume: number;
    prefillIntensity: number;
    sessionPending?: boolean;
    savedVolume?: number | null;
    savedIntensity?: number | null;
}): boolean {
    if (input.sessionPending) return false;
    if (input.loadTouched) return true;
    if (input.loadLoading) return false;
    if (
        input.savedVolume != null &&
        input.savedIntensity != null &&
        input.formVolume === input.savedVolume &&
        input.formIntensity === input.savedIntensity
    ) {
        return true;
    }
    return input.formVolume === input.prefillVolume && input.formIntensity === input.prefillIntensity;
}
