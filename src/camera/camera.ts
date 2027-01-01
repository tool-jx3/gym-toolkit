/** 開鏡頭（getUserMedia）。畫面只留在這台裝置上。 */

/** user＝前面的鏡頭、environment＝後面的；電腦只有一個鏡頭時都一樣 */
export type Facing = 'user' | 'environment';
export async function openCamera(facing: Facing): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera');
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } },
  });
}
export const closeCamera = (s: MediaStream | null): void => {
  for (const t of s?.getTracks() ?? []) t.stop();
};
/** 打不開的原因，說給使用者聽 */
export const cameraError = (e: unknown): string => {
  const name = (e as { name?: string } | null)?.name;
  if (name === 'NotAllowedError')
    return '沒有鏡頭的權限。到瀏覽器的網站設定允許使用鏡頭，再按一次。';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return '找不到鏡頭。';
  return '鏡頭打不開，可能有別的程式正在用。';
};
