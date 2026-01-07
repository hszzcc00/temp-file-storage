# 免费域名申请指南

## 🎯 免费域名选项对比

| 域名后缀 | 提供商 | 有效期 | 说明 | 申请难度 |
|---------|--------|--------|------|---------|
| `.tk` | Freenom | 1年 | 最常见的免费域名 | ⭐ 简单 |
| `.ml` | Freenom | 1年 | 免费顶级域名 | ⭐ 简单 |
| `.ga` | Freenom | 1年 | 免费顶级域名 | ⭐ 简单 |
| `.cf` | Freenom | 1年 | 免费顶级域名 | ⭐ 简单 |
| `.eu.org` | EU.org | 1年 | 欧洲组织域名 | ⭐⭐ 中等 |
| `.co` | Freenom | 1年 | 哥伦比亚域名 | ⭐ 简单 |

**推荐：** `.tk` 或 `.ml` - 最稳定，使用人数多

---

## 📝 方案一：Freenom（最简单）

### 第一步：访问 Freenom

1. 打开 [https://www.freenom.com](https://www.freenom.com)
2. 点击右上角 **Sign in**
3. 选择 **Create account**

### 第二步：注册账户

**填写信息：**
- 名字（First Name）
- 姓氏（Last Name）
- 邮箱（Email）
- 密码（Password）
- 验证码

**点击 Register**

### 第三步：搜索域名

1. 返回首页
2. 在搜索框输入你想要的域名
   - 例如：`myfilestorage`
3. 点击 **Check Availability**

### 第四步：选择域名

1. 看到可用的域名列表
2. 选择你喜欢的后缀（`.tk` / `.ml` / `.ga` 等）
3. 点击 **Select** 按钮

### 第五步：完成注册

1. 选择有效期：**12 Months @ FREE**
2. 点击 **Continue**
3. 确认信息
4. 点击 **Complete Order**

### 第六步：激活域名

1. 检查邮箱
2. 点击激活链接
3. 域名激活成功！

---

## 🔧 方案二：EU.org（更稳定）

### 第一步：访问 EU.org

1. 打开 [https://eu.org](https://eu.org)
2. 点击 **Request a domain name**

### 第二步：填写申请表

**基本信息：**
- 域名（Domain name）：输入你想要的域名
- 管理员邮箱（Admin email）
- 技术联系邮箱（Technical contact email）

**DNS 配置：**
- 主 DNS：`ns1.eu.org`
- 备用 DNS：`ns2.eu.org`

### 第三步：提交申请

1. 检查信息无误
2. 点击 **Submit**
3. 等待审核（通常 1-3 天）

### 第四步：激活域名

1. 收到批准邮件
2. 点击激活链接
3. 域名激活成功！

---

## 🌐 配置域名到阿里云

### 第一步：获取 DNS 信息

**Freenom 用户：**
1. 登录 Freenom
2. 进入 **My Domains**
3. 点击你的域名
4. 选择 **Manage Domain**
5. 点击 **Management Tools** → **Nameservers**
6. 记下当前的 Nameservers

**EU.org 用户：**
- 使用 `ns1.eu.org` 和 `ns2.eu.org`

### 第二步：在阿里云添加域名

1. 登录 [阿里云控制台](https://console.aliyun.com)
2. 进入 **云解析 DNS**
3. 点击 **添加域名**
4. 输入你的免费域名
5. 点击 **确定**

### 第三步：获取阿里云 DNS

1. 点击你添加的域名
2. 查看 **DNS 服务器地址**
3. 复制两个 DNS 地址，例如：
   - `ns1.alidns.com`
   - `ns2.alidns.com`

### 第四步：更新 Freenom DNS

**如果使用 Freenom：**

1. 登录 Freenom
2. 进入 **My Domains**
3. 点击你的域名
4. 选择 **Manage Domain**
5. 点击 **Management Tools** → **Nameservers**
6. 选择 **Use custom nameservers**
7. 输入阿里云的 DNS：
   - `ns1.alidns.com`
   - `ns2.alidns.com`
8. 点击 **Change Nameservers**

### 第五步：在阿里云添加 A 记录

1. 登录阿里云控制台
2. 进入 **云解析 DNS**
3. 点击你的域名
4. 点击 **添加记录**
5. 填写信息：
   - 记录类型：`A`
   - 主机记录：`@` 或 `www`
   - 记录值：你的 ECS 公网 IP
   - TTL：`600`
6. 点击 **确定**

### 第六步：验证配置

```bash
# 检查 DNS 是否生效（5-48 小时）
nslookup your-domain.com

# 或使用 dig
dig your-domain.com

# 应该看到你的 ECS IP
```

---

## ⚠️ 注意事项

### Freenom 域名

✅ **优点：**
- 完全免费
- 申请简单
- 即时生效

❌ **缺点：**
- 需要每年续期
- 可能被收回（如果不活跃）
- 有些服务不支持

**续期方法：**
1. 登录 Freenom
2. 进入 **My Domains**
3. 点击 **Renew domain**
4. 选择 **12 Months @ FREE**
5. 完成续期

### EU.org 域名

✅ **优点：**
- 更稳定
- 审核后不需续期
- 支持更多服务

❌ **缺点：**
- 需要审核（1-3 天）
- 申请流程稍复杂

---

## 🔗 推荐方案

### 最快方案（5分钟）
1. 使用 Freenom 申请 `.tk` 域名
2. 在阿里云添加 A 记录
3. 等待 DNS 生效（5-48 小时）

### 最稳定方案（3天）
1. 使用 EU.org 申请 `.eu.org` 域名
2. 等待审核
3. 在阿里云添加 A 记录
4. 等待 DNS 生效

---

## 🆘 常见问题

### Q: DNS 多久生效？
**A:** 通常 5-48 小时，有时更快。可以使用 `nslookup` 检查。

### Q: 如何检查 DNS 是否生效？
```bash
nslookup your-domain.com
# 或
dig your-domain.com +short
```

### Q: 域名被收回了怎么办？
**A:** Freenom 会在到期前 30 天发送续期提醒邮件。及时续期即可。

### Q: 能否将免费域名转移到其他平台？
**A:** 可以，但需要获取转移码。建议保持在原平台。

### Q: 免费域名可以用于商业用途吗？
**A:** 可以，但要遵守相关法律和平台规则。

### Q: 如何设置邮箱转发？
**A:** 在阿里云云解析中添加 MX 记录。

---

## 📚 相关资源

- Freenom: https://www.freenom.com
- EU.org: https://eu.org
- 阿里云云解析: https://dns.console.aliyun.com
- DNS 检查工具: https://mxtoolbox.com

---

## ✅ 域名配置检查清单

- [ ] 在 Freenom 或 EU.org 申请了域名
- [ ] 在阿里云添加了域名
- [ ] 获取了阿里云的 DNS 地址
- [ ] 在 Freenom/EU.org 更新了 Nameservers
- [ ] DNS 已生效（使用 nslookup 验证）
- [ ] 在阿里云添加了 A 记录
- [ ] 域名可以访问应用

---

**域名申请完成！现在你可以用自己的域名访问应用了。** 🎉
