# Rebased Blazor compatibility matrix — Issue #488

- Tested source HEAD: `13652b0da274b4c388fd362f2a509224c9ab6176` (after rebase onto `bluent-v3` `631803aaa669af50a8a12dba6029aff38fc36cbd`).
- Probe: `scripts/quality/probe_v3_compatibility_runtime.mjs`, using native CDP `Input.insertText` for TextField input and asserting both native DOM value and Blazor-bound model value.
- Result: **404/404 assertions passed**, zero probe errors across Chrome/Edge × Server/WASM; 101 assertions per cell.
- Each cell includes responsive light/dark and LTR/RTL captures, native browser site zoom 200%/400%, forced-colors/reduced-motion emulation, AX tree and cleanup evidence. PNG files are integrity evidence, not screenshot pixel-diff or visual design approval.

| Browser | Renderer | Result | Files |
| --- | --- | ---: | ---: |
| Edge | Server | 101/101 | 14 |
| Chrome | Server | 101/101 | 14 |
| Edge | WASM | 101/101 | 14 |
| Chrome | WASM | 101/101 | 14 |

## Artifact manifest

### Edge / Server
- `native-site-zoom-Edge-Server.json` — 13,417 bytes — SHA-256 `cbd22df76cc23e5df19517c6ede287202228b509ddc6fd9220724ee50655aa04`
- `native-zoom-200-Edge-Server.png` — 45,938 bytes — SHA-256 `dd470f33533dd8eb6b380a5a0fa3f60c4c2732fd6fa24d38f98e15b4ce661982`
- `native-zoom-400-Edge-Server.png` — 57,920 bytes — SHA-256 `a373d30f36055fc193d7d469019eb3d157ede7cceecbbb859fd147eff4381e47`
- `server-Edge-1280-dark-rtl.png` — 49,639 bytes — SHA-256 `1497b3265910f3cd9c1ecbfbf655baead84bcf00284412e57063a849bf656357`
- `server-Edge-1280-light-ltr.png` — 48,608 bytes — SHA-256 `5c70d156fa1cc703bd0f8ebb0af0b4e67f5f3c17fa4ec4f2410cffee465f1eff`
- `server-Edge-320-dark-rtl.png` — 31,064 bytes — SHA-256 `2d21a2826710480fe6766564d574351d5cf502d8b6430d695247748509b6c0c6`
- `server-Edge-320-light-ltr.png` — 30,538 bytes — SHA-256 `7688a286bb17298405c822c560fa52bc90e68f457b55f6dde12b6d772675fa6d`
- `server-Edge-768-dark-ltr.png` — 44,674 bytes — SHA-256 `a9ab2850e9354621719fcb8bc9955e3f484ef6642db0878445d6eaf082fc4695`
- `server-Edge-768-light-rtl.png` — 44,479 bytes — SHA-256 `9564ae24d3322d2703b4a42627bd16e8361f41fffebe5dd71526627ce3da2c6a`
- `server-Edge-rtl-emulated-contrast.png` — 45,984 bytes — SHA-256 `2d5f2d50d144d7a5a13ae3a051bf11fe9689612d29b3db0ed137f1d3ed862541`
- `server-Edge.json` — 44,955 bytes — SHA-256 `e2c8e7bec4522d998841e3793e80dcd272881c9ff35050cf7951314fb0b085e2`
- `tile-layout-server-edge-desktop.png` — 35,987 bytes — SHA-256 `d9295e36297238ec4f84fba4a46b573c6d717d357726776b7c188bc65f48ec9d`
- `tile-layout-server-edge-mobile.png` — 22,436 bytes — SHA-256 `13bcd5853e0326162b5232edab10f89f5e9b3cafcf6b4edb5a235c616705d9ef`
- `tile-layout-server-edge.json` — 2,720 bytes — SHA-256 `7240c9d3a31c7568d79f1a3f1a8ff5ebb6c595d608d20dffb9f9185f1a79f65e`

### Chrome / Server
- `native-site-zoom-Chrome-Server.json` — 13,429 bytes — SHA-256 `2c15de61030258ab12484fa129c6e333b76267cb6eb56b19af012818c86e90d0`
- `native-zoom-200-Chrome-Server.png` — 45,211 bytes — SHA-256 `93fa284dc7b15511c50bcbdebfb815b88bf43855f3d4d691b16886cd6edfc814`
- `native-zoom-400-Chrome-Server.png` — 58,090 bytes — SHA-256 `9c06653ac181e15de24e52ae9444fa2e68ada52313ccdb63af194315020feca1`
- `server-Chrome-1280-dark-rtl.png` — 49,700 bytes — SHA-256 `1a6be3e1d839bd0668e743f3a052f030c9df83e7f3203d862874d74fe3d10d4c`
- `server-Chrome-1280-light-ltr.png` — 48,655 bytes — SHA-256 `f2492b5fe1387b5153c2f73d96c451f1ad93f8fe0760850067943ae1538aa859`
- `server-Chrome-320-dark-rtl.png` — 31,111 bytes — SHA-256 `d00f2ed1e9e9638e5db1b6f9ce5fc3ad60e7e8bdea89b94a7f431856169ade1f`
- `server-Chrome-320-light-ltr.png` — 30,584 bytes — SHA-256 `4504b84c8f9d56477f005145ccb4dc38bbe66596b1d02a53765056f75f41b836`
- `server-Chrome-768-dark-ltr.png` — 44,712 bytes — SHA-256 `c38bd96cc4a31085d55664347382763fce03ef1be528879a758acf8fcdb80240`
- `server-Chrome-768-light-rtl.png` — 44,523 bytes — SHA-256 `4e50470dd84ab7491d8e260018b3ed2c3956cbe7e6db8627ff424da2b9010444`
- `server-Chrome-rtl-emulated-contrast.png` — 46,021 bytes — SHA-256 `b2156cdc31a6bd947a771311176ba8554a4b0f06dc9e070365c99f80dbef887d`
- `server-Chrome.json` — 44,987 bytes — SHA-256 `307e4f1ee5f3e5c029dd51650ba7014de2b46f58866bcb20887a54dff53f6ebe`
- `tile-layout-server-chrome-desktop.png` — 36,046 bytes — SHA-256 `366663ceae6111ca44a3188c54d3b99adb8687d5b0f17ce08b0986e4f3b97ccd`
- `tile-layout-server-chrome-mobile.png` — 22,518 bytes — SHA-256 `f70605fc6c2a879029421922e60980e811534571416ff2cd4e03a4ed5ec1be50`
- `tile-layout-server-chrome.json` — 2,726 bytes — SHA-256 `7d221a3458bd694616870bc67a8ead6c425e201c9ed5da1536dc1494b68ab064`

### Edge / WASM
- `native-site-zoom-Edge-WASM.json` — 13,422 bytes — SHA-256 `b8633279cdcb72b18bf55cce1f0dc85bc4ad2e861e779da40a03d4f4c33a51cb`
- `native-zoom-200-Edge-WASM.png` — 51,342 bytes — SHA-256 `6653205d4e5c241098307ab6cc299986a1479d9762099698da4743ff3ce8b615`
- `native-zoom-400-Edge-WASM.png` — 43,525 bytes — SHA-256 `85b24160e7ffaa70308656bd54e0ab31dd9a48b9fd2b470d7e385b649f4ba06a`
- `tile-layout-wasm-edge-desktop.png` — 30,738 bytes — SHA-256 `8c88c25e017ab9f25c3df3dd07a20f26058cb20fe7c20f893cfd897d442c756f`
- `tile-layout-wasm-edge-mobile.png` — 18,222 bytes — SHA-256 `253c76132c7320bf7dddcd1f3e6807821e252d0c187705fc7b3002ffbf4f8668`
- `tile-layout-wasm-edge.json` — 2,579 bytes — SHA-256 `a0ce181384832a5c5e563c1cdfee896957c7106594356ff60db914b626c2719a`
- `wasm-Edge-1280-dark-rtl.png` — 51,255 bytes — SHA-256 `9c42b95920a2b69ef257dd08c2cb6afc4ba99567c4608dc785980373fbf60ad3`
- `wasm-Edge-1280-light-ltr.png` — 50,333 bytes — SHA-256 `53976770cb082f2884c98163ee9562302ca7a30dfd51bd08351d8d2527a618d2`
- `wasm-Edge-320-dark-rtl.png` — 31,918 bytes — SHA-256 `c8d480ef93211a0e6f6fb730f343b2e31197b79633150e08a34a8c597fcff06a`
- `wasm-Edge-320-light-ltr.png` — 31,284 bytes — SHA-256 `61bc1979cace012cb1de44db21857235c1b0f01eab52d35327f6bdec03540041`
- `wasm-Edge-768-dark-ltr.png` — 46,279 bytes — SHA-256 `e468d4d1f585fa62a0ad28d0b49c12d771dafee219370696d3cd41106b9b2b62`
- `wasm-Edge-768-light-rtl.png` — 45,779 bytes — SHA-256 `01cb3e0cdce96a0eee9972830b98f6753900ba9029d184865e70d0b1ca6cbad7`
- `wasm-Edge-rtl-emulated-contrast.png` — 47,531 bytes — SHA-256 `406ef0d990b57ab788745d36dd498daa1f0eff539f4798238631fad0fdc94da3`
- `wasm-Edge.json` — 44,665 bytes — SHA-256 `82de0379ec5bb1b030e61fa39c117a97aadfd9e33419e74d394b3818c401127f`

### Chrome / WASM
- `native-site-zoom-Chrome-WASM.json` — 13,434 bytes — SHA-256 `dd2fb3107c3e3d235fe846a7142b64d4a1ac6c795b15ae63b06764439e7552a5`
- `native-zoom-200-Chrome-WASM.png` — 51,076 bytes — SHA-256 `b2596cf6db5fddd797cdf48a5f120aab27e3337dfc9be2980b6a26c8b5c40a79`
- `native-zoom-400-Chrome-WASM.png` — 45,538 bytes — SHA-256 `ba71897a57b73fa63ddde8a1f03b9ba8b9ce7f65ec1de4d28e0cc187a5d32b14`
- `tile-layout-wasm-chrome-desktop.png` — 30,780 bytes — SHA-256 `c2fa0281da8c48492d0efb4b3b29333a59a70e308925b57c1c9dbc957aedce74`
- `tile-layout-wasm-chrome-mobile.png` — 18,292 bytes — SHA-256 `6639f7ad851690a4cc90f4965c98ec8dc5ad57a600d3effd589e1547dbf20d8c`
- `tile-layout-wasm-chrome.json` — 2,585 bytes — SHA-256 `2eda2814ffd03ac0c5b62b14720f8a2e10b9f3a734860cefa1fba5d7b89cddfa`
- `wasm-Chrome-1280-dark-rtl.png` — 51,317 bytes — SHA-256 `7dc16e7de247a096948782e956c46d3d302673a8a9aff0c49f0af2e4f506cc83`
- `wasm-Chrome-1280-light-ltr.png` — 50,378 bytes — SHA-256 `d0fd311e1786fe77d95fdbef181c8c97ecf8d76c2f63639538ea1d19c6579f57`
- `wasm-Chrome-320-dark-rtl.png` — 31,989 bytes — SHA-256 `cbe4e2e6d2ad1536469fa2183572f80f557bde92d05a013ea4431ad89c7ece63`
- `wasm-Chrome-320-light-ltr.png` — 31,321 bytes — SHA-256 `70c4bfc17a9c50ba646b01d3d843a2612090ed4c5f20d12a2b2ace065151a246`
- `wasm-Chrome-768-dark-ltr.png` — 46,315 bytes — SHA-256 `ca4f6972219573a3829cda3095aa95ae4f4eef12fdd9e4e97de607a6cd587038`
- `wasm-Chrome-768-light-rtl.png` — 45,824 bytes — SHA-256 `a3949402a41796cbde98d023d96936207e26ebaeda26610dd78a618fd9b8e598`
- `wasm-Chrome-rtl-emulated-contrast.png` — 47,566 bytes — SHA-256 `b999b7542fc2c5d64b989dc2cb5d29dd4ba2df9a24f96e3da92c9c29ca62b7ad`
- `wasm-Chrome.json` — 44,697 bytes — SHA-256 `6f985bebeb61c38166cefef745db2a5b62f4dea12d2e45a5f3e2cdb7478c8671`

Residual limits: this browser matrix does not certify physical-device touch, spoken screen-reader output, complete keyboard-only graph editing, screenshot pixel parity or human designer sign-off.
