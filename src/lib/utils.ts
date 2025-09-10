import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * クラス名を効率的に結合するユーティリティ
 * Why: TailwindCSSのクラス競合を防ぎ、動的スタイリングを最適化
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
