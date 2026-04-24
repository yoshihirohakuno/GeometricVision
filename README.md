# Geometric Vision — Interactive WebGL Experience

MediaPipeの手認識とWebGLシェーダによるインタラクティブな幾何学ビジュアル体験。

## 概要

カメラ映像（またはプロシージャル生成パターン）を幾何学グリッド（六角形・三角形・グリッド）でモザイク化し、手のジェスチャーでリアルタイムに操作できるインタラクティブWebGL体験です。

### 主な表現

- **幾何学テッセレーション**: 六角形・三角形・グリッドパターンでの映像分割
- **プリズム風エフェクト**: セル境界での色収差・屈折・エッジ発光
- **MediaPipe手認識**: 手のランドマーク追跡による板ポリ変形
- **ジェスチャー操作**: 左手ピンチ→カラーチェンジ、右手ピンチ→グリッド細分化
- **パーティクルシステム**: GLSLシェーダによる浮遊パーティクル
- **ポストプロセス**: Bloom、ビネット

## 技術スタック

| 技術 | 用途 |
|------|------|
| Vite | ビルド・開発サーバー |
| React | UIフレームワーク |
| TypeScript | 型安全 |
| three.js | 3Dレンダリング |
| @react-three/fiber | React-three.js統合 |
| @react-three/postprocessing | ポストプロセス |
| @mediapipe/tasks-vision | 手認識 |
| Zustand | 状態管理 |
| GLSL | カスタムシェーダ |

## セットアップ手順（Ubuntu/WSL）

```bash
# nvm が入っている前提
nvm install --lts
nvm use --lts

# プロジェクトディレクトリへ移動
cd webgl-demo

# 依存インストール
npm install

# 開発サーバー起動
npm run dev
```

ブラウザで `http://localhost:5173` を開く。

## 操作方法

### カメラモード（推奨）
- 🤲 **両手を動かす**: 板ポリの四隅が手に追従して変形
- ✋ **左手ピンチ**: カラーパレットを切り替え
- 🤚 **右手ピンチ**: モザイクグリッドを細分化

### マウスモード
- 🖱️ **マウス移動**: カーソル位置にグロー効果
- 下部UIボタンでパターン・色・品質を操作

### HUDコントロール
- **Quality**: Low / Medium / High（描画品質）
- **Pattern**: ▦ Grid / ⬡ Hexagon / △ Triangle
- **Palette**: Amethyst / Sapphire / Emerald / Ruby / Topaz / Prism
- **Grid**: モザイク分割数（4〜64）
- **⊞**: フルスクリーン切替

## ディレクトリ構成

```
src/
├── app/           # アプリケーション制御
├── components/    # UI部品（Loading, HUD, CameraPermission, Fallback）
├── scene/         # three.js / R3F シーン制御
├── shaders/       # GLSL（テッセレーション、パーティクル）
├── mediapipe/     # MediaPipe手認識ラッパー
├── config/        # 演出パラメータ設定
├── hooks/         # カスタムフック
├── stores/        # Zustand状態管理
├── lib/           # ユーティリティ
└── styles/        # CSS
```

## 対応ブラウザ

- ✅ Chrome 最新版（推奨）
- ✅ Edge 最新版
- ⚠️ Safari（簡易対応）
- ⚠️ モバイル（縮退表示）

## ライセンス

MIT
