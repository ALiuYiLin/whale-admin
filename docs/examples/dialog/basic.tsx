import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@whale-admin/components'
import { ClientOnly } from 'vitepress-react'

export default function DialogBasic() {
  return (
    <ClientOnly>
      <Dialog>
        <DialogTrigger asChild>
          <Button>打开对话框</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑资料</DialogTitle>
            <DialogDescription>修改后立即生效，请确认内容无误。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ClientOnly>
  )
}
