import Link from 'next/link'
import { Button } from '@/components/ui/Button'

/**
 * メインアクションボタン群
 * Why: ユーザーフローの入口として明確な導線を提供
 */
export function CTAButtons() {
  return (
    <div className="mt-12 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
      <Link href="/skills-from-salary">
        <Button 
          variant="primary" 
          className="animate-fade-in-up delay-400"
        >
          単価からスキルを調べる →
        </Button>
      </Link>
      <Link href="/assessment">
        <Button 
          variant="secondary" 
          className="animate-fade-in-up delay-500"
        >
          スキルシートをアップロードして査定する →
        </Button>
      </Link>
    </div>
  )
}
