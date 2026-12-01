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
  IconMenu,
  IconMonitor,
  IconShield,
  IconUsers,
} from '../../.vitepress-react/components/demo-icons'

export default function SidebarExpanded() {
  return (
    <div className="demo-sidebar-frame">
      <Sidebar>
        <SidebarBrand icon={<IconLogo />} title="若依管理" subtitle="ADMIN CONSOLE" />
        <SidebarNav>
          <SidebarGroup label="工作">
            <SidebarItem icon={<IconHome />} active>首页</SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="系统管理">
            <SidebarItem icon={<IconUsers />} badge={128}>用户管理</SidebarItem>
            <SidebarItem icon={<IconShield />}>角色管理</SidebarItem>
            <SidebarItem icon={<IconMenu />}>菜单管理</SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="运维">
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
