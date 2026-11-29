// 仓库根只对后端（server）的暂存文件跑 ESLint。
// 前端 web/ 使用 Vite+（vp lint / vp fmt），不接入这里的 pre-commit。
export default {
  'server/**/*': 'eslint --fix',
}
