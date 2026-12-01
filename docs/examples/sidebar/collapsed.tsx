import {
  Sidebar,
  SidebarBrand,
  SidebarGroup,
  SidebarItem,
  SidebarNav,
  SidebarSpacer,
  SidebarStatus,
  SidebarUser,
} from '@whale-admin/components'

import {
  IconHome,
  IconLogo,
  IconMonitor,
  IconShield,
  IconUsers,
} from '../../.vitepress-react/components/demo-icons'

export default function SidebarCollapsed() {
  return (
    <div className="demo-sidebar-frame demo-sidebar-frame--auto">
      <Sidebar collapsed>
        <SidebarBrand icon={<IconLogo />} title="若依管理" />
        <SidebarNav>
          <SidebarGroup>
            <SidebarItem icon={<IconHome />} active>首页</SidebarItem>
            <SidebarItem icon={<IconUsers />}>用户管理</SidebarItem>
            <SidebarItem icon={<IconShield />}>角色管理</SidebarItem>
            <SidebarItem icon={<IconMonitor />}>系统监控</SidebarItem>
          </SidebarGroup>
        </SidebarNav>
        <SidebarSpacer />
        <SidebarStatus title="所有服务正常" description="3 个节点 · 99.98% 可用" />
        <SidebarUser name="若依" role="超级管理员" avatarText="若" />
      </Sidebar>
    </div>
  )
}
