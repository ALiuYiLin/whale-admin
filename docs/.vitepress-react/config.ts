import { defineConfig } from 'vitepress-react'
import { demoPlugin } from './plugins/demo'
import { mermaidPlugin } from './plugins/mermaid'

export default defineConfig({
  title: 'Whale Admin',
  description: 'Whale Admin 全栈管理系统文档：NestJS 后端 + Vue3 管理端 + React 组件库',
  lang: 'zh-CN',
  cleanUrls: true,
  markdown: {
    config(md) {
      md.use(demoPlugin)
      md.use(mermaidPlugin)
    },
  },
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/' },
      { text: '架构', link: '/architecture/' },
      { text: '组件', link: '/components/' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '项目概览', link: '/guide/' },
            { text: '后端 server', link: '/guide/server' },
            { text: '前端 web', link: '/guide/web' },
            { text: '组件库', link: '/guide/components' },
            { text: 'Mermaid 图表', link: '/guide/mermaid' },
          ],
        },
      ],
      '/architecture/': [
        {
          text: '架构',
          items: [
            { text: '总体架构', link: '/architecture/' },
            {
              text: 'access 模块',
              items: [
                { text: '总体架构', link: '/architecture/access/' },
                { text: '数据库设计', link: '/architecture/access/db' },
              ],
            },
            {
              text: 'dict 模块',
              items: [
                { text: '总体架构', link: '/architecture/dict/' },
                { text: '数据库设计', link: '/architecture/dict/db' },
              ],
            },
            {
              text: 'log 模块',
              items: [
                { text: '总体架构', link: '/architecture/log/' },
                { text: '数据库设计', link: '/architecture/log/db' },
              ],
            },
            {
              text: 'todo 模块',
              items: [
                { text: '总体架构', link: '/architecture/todo/' },
                { text: '数据库设计', link: '/architecture/todo/db' },
              ],
            },
            { text: '数据库适配', link: '/architecture/database' },
            { text: '扩展机制实现', link: '/architecture/mechanism' },
            { text: 'RBAC 重构方案', link: '/architecture/refactor-plan' },
          ],
        },
      ],
      '/components/': [
        {
          text: '组件',
          items: [
            { text: '总览', link: '/components/' },
            { text: 'Button 按钮', link: '/components/button' },
            { text: 'Input 输入框', link: '/components/input' },
            { text: 'Textarea 文本域', link: '/components/textarea' },
            { text: 'Label 标签', link: '/components/label' },
            { text: 'Card 卡片', link: '/components/card' },
            { text: 'Badge 徽标', link: '/components/badge' },
            { text: 'Dialog 对话框', link: '/components/dialog' },
            { text: 'Sidebar 侧边栏', link: '/components/sidebar' },
          ],
        },
      ],
    },
    outline: {
      level: [2, 3],
    },
    footer: {
      message: '基于 MIT 许可发布',
      copyright: 'Copyright © 2026 Whale Admin',
    },
  },
})
