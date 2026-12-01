import { defineTheme } from 'vitepress-react'
import Theme from 'vitepress-react/theme'
import '@whale-admin/components/style.css'
import './custom.css'

export default defineTheme({
  extends: Theme,
})
