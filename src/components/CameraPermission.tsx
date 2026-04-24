import styles from './CameraPermission.module.css'

interface Props {
  onAllow: () => void
  onDeny: () => void
}

export function CameraPermission({ onAllow, onDeny }: Props) {
  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <div className={styles.icon}>🔮</div>
        <h2 className={styles.title}>カメラで体験する</h2>
        <p className={styles.description}>
          カメラを使うと、手の動きでビジュアルを操作できます。
          <br />
          両手で形を変え、ジェスチャーで色やパターンを切り替えましょう。
        </p>

        <div className={styles.buttons}>
          <button className={styles.btnPrimary} onClick={onAllow} id="camera-allow-btn">
            📷 カメラを有効にする
          </button>
          <button className={styles.btnSecondary} onClick={onDeny} id="camera-deny-btn">
            マウスで体験する
          </button>
        </div>

        <p className={styles.privacy}>
          カメラ映像は端末内でのみ処理され、外部に送信されません。
        </p>
      </div>
    </div>
  )
}
