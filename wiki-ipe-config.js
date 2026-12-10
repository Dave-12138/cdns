// InPageEdit NEXT
// const IPE_LINK = "https://cdn.jsdelivr.net/npm/@inpageedit/core/dist/index.js"
// document.body.append(
//     Object.assign(document.createElement('script'), {
//         src: IPE_LINK,
//         type: 'module',
//     })
// )
import { Schema } from "https://cdn.jsdelivr.net/npm/@inpageedit/core@canary/dist/index.js";
// const { Schema } = await import("https://proxy.dave-12138.cn/https://cdn.jsdelivr.net/npm/@inpageedit/core/dist/index.js");

(window.__IPE_MODULES__ = window.__IPE_MODULES__ || []).push(function (ipe) {
    const apipath = mw.config.values.wgScript.replace(/index\.php$/,'api.php');
    ipe.plugin({
        inject: ['preferences'],
        name: "sync-preferences",
        apply: function (ctx) {
            ctx.preferences.setMany({
                "analytics.enabled": true,
                "formatEditSummary.template": "[IPEN] /* ${section} */ ",
                "inArticleLinks.redlinks": false,
                "market.registries": [
                    "https://registry.ipe.wiki/registry.v2.json"
                ],
                "marketPlugins.https://registry.ipe.wiki/registry.v2.json#code-mirror": {},
                "quickEdit.summary": "{section.autocomment} [IPEN] ",
                "quickEdit.summaryOldRevision": "{section.autocomment} [IPEN] ",
                "quickMove.reason": "[IPEN:Move] ",
                "quickRedirect.reason": "[IPEN:Redirect] ",
                "quickUpload.summary": "[IPEN:Upload] ",
                "toolbox.alwaysShow": true
            })
        },
    })
    ipe.plugin({
        inject: ['toolbox', 'modal'],
        name: "quick-special",
        apply: function (ctx) {
            const pageName = window.mw?.config.get('wgPageName')
            const styleEl = document.createElement('style');
            styleEl.innerHTML = `.quick-special-div{display:flex;} .quick-special-div>div{flex:1 1 50%}`
            document.head.appendChild(styleEl);
            const btnId = 'quick-special';
            ctx.on('dispose', () => {
                styleEl.remove();
                ctx.toolbox.removeButton(btnId);
            });
            const caches = { prefix: "", link: "" }
            ctx.toolbox.addButton({
                id: btnId,
                icon: 'S',
                tooltip: '前缀与嵌入',
                group: "group2",
                index: 8,
                onClick: () => {

                    if (pageName && !pageName.startsWith("Special:")) {
                        const divPrefix = document.createElement('div');
                        const divLink = document.createElement('div');
                        if (!caches.link) {

                            fetch(`${apipath}?${new URLSearchParams({
                                action: 'parse',
                                format: 'json',
                                contentmodel: 'wikitext',
                                text: `{{Special:前缀索引/${pageName}}}THIS_IS_SPLIT{{Special:链入页面/${pageName}|limit=50|hidelinks=1}}`
                            })}`).then(e => e.json()).then(t => {
                                [divPrefix.innerHTML, divLink.innerHTML] = [caches.prefix,caches.link] = t.parse.text['*'].split('<p>THIS_IS_SPLIT</p>')
                            })
                        } else {
                            divPrefix.innerHTML = caches.prefix;
                            divLink.innerHTML = caches.link;
                        }
                        const divModalContent = document.createElement('div');
                        divModalContent.classList.add('quick-special-div');
                        divModalContent.innerHTML = `<div class="quick-prefix"><a href="/Special:前缀索引/${pageName}"><h3>Special:前缀索引</h3></a></div><div class="quick-link"><a href="/Special:链入页面/${pageName}"><h3>Special:链入页面</h3></a></div>`
                        divModalContent.querySelector('.quick-prefix').appendChild(divPrefix);
                        divModalContent.querySelector('.quick-link').appendChild(divLink);
                        const md = ctx.modal.createObject({
                            title: "Special&" + pageName,
                            content: divModalContent,
                            className: "quick-special",
                            sizeClass: 'mediumToLarge',
                            center: true
                        }).init();
                        md.show();

                    }
                }
            })
        },
    })
})