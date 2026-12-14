# GEO 运营驾驶舱

[打开运营总览](https://taylorzhengt-a11y.github.io/geo-operations-dashboard/) · [打开作战日历](https://taylorzhengt-a11y.github.io/geo-operations-dashboard/#calendar)

纯静态演示应用，使用虚拟企业和模拟数据。演示日期固定为 2026 年 12 月 14 日，下一周有 20 项预排任务。数据保存在当前浏览器，访客之间互不共享。请勿录入真实客户信息，也不要将密钥、客户数据或内部报告提交到公开仓库。

## 快速试用

- 周六、周日固定休假，不能排任务，逾期只累计工作日。
- 在主管页点击「优化师看板」或团队成员姓名即可打开个人看板。个人链接按名单依次为 `#member/1`、`#member/2`、`#member/3`、`#member/4`，这些是演示视图，未实现登录权限和跨设备同步。
- 点击周视图里某人的日期格，再点「排任务」，可直接指定负责人和截止日期。
- 「排期」按截止日归档，「实际完成」按完成日归档。逾期未完成属于未完成任务的子集。
- 点击顶部数字查看期间任务，按成员和类型筛选。点击任务可以查看或修改未完成事项。
- 在「数据与设置」中可恢复初始模拟数据。

## 本地预览与发布

在仓库根目录执行 `python -m http.server 8000`，浏览器打开 http://localhost:8000/ 。

GitHub Pages 的发布源为 main 分支根目录。完成本地检查后将变更提交到 main，GitHub Pages 会自动构建和发布。发布进度可在仓库 Actions 中查看。若需回滚，使用 revert 撤销有问题的提交后推送。其他托管地址不会随该仓库同步。

## 文件说明

- index.html 为网页入口，style.css 和 calendar.css 负责界面。
- data.js 生成模拟数据，ui.js 渲染运营看板，actions.js 处理业务操作。
- calendar.js 负责周月视图、日程筛选和任务联动。
