import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** 合并 className，后写的 Tailwind 类会覆盖冲突的前者 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
