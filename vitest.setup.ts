import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

/**
 * react-aria が使うブラウザAPIのうち、jsdomに実装が無いものを補う。
 * いずれも位置やサイズの計算に関わるもので、レイアウトの検証はE2Eの担当のため
 * ここでは呼び出しが失敗しないことだけを保証すれば足りる。
 */
// `new` で呼ばれるためアロー関数ではなく関数宣言にする。
// コンストラクタがオブジェクトを返すと、そのオブジェクトがインスタンスになる。
function ResizeObserverStub() {
  return {
    observe: () => {},
    unobserve: () => {},
    disconnect: () => {},
  };
}

vi.stubGlobal("ResizeObserver", ResizeObserverStub);

vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
}));

Element.prototype.scrollIntoView = () => {};

// テスト間でDOMが残らないようにする。
afterEach(() => {
  cleanup();
});
