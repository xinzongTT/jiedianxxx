# Argosbx 节点命令生成器

这是一个基于 Argosbx 的二开版本，新增 `block` 环境变量，用来在生成 Xray 和 sing-box 配置时封禁指定平台。

在线页面适合部署到 GitHub Pages，直接打开 `index.html` 即可生成一键安装命令。

## 快速使用

```bash
block=yt,x,fb,tg xhpt=30250 bash <(curl -Ls https://raw.githubusercontent.com/xinzongTT/jiedianxxx/main/argosbx.sh)
```

支持的封禁项：

```text
yt / youtube
x / twitter
fb / facebook
tg / telegram
all
none
```

`fb` 只包含 Facebook 和 Messenger 相关域名，不包含 Instagram 和 WhatsApp。

## 常用示例

```bash
block=all xhpt=30250 reym=apple.com bash <(curl -Ls https://raw.githubusercontent.com/xinzongTT/jiedianxxx/main/argosbx.sh)
```

```bash
block=yt,tg vlpt=443 name=LiveNode bash <(wget -qO- https://raw.githubusercontent.com/xinzongTT/jiedianxxx/main/argosbx.sh)
```

## 文件说明

```text
argosbx.sh                         二开后的安装脚本
index.html                         静态可视化命令生成页面
assets/app.js                      页面命令生成逻辑
assets/style.css                   页面样式
tests/test_argosbx_block_static.py block 规则静态测试
tests/test_site_static.py          页面静态测试
```

## 验证

```bash
python -m unittest discover -s tests -v
sh -n ./argosbx.sh
```

`agsbx res` 只重启，规则会保留；`agsbx rep` 会重新生成配置，需要重新带上 `block=...`。
