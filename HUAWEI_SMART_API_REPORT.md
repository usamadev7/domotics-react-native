# Huawei Smart WEB Interface — API Inventory & Test Report

**Date:** 2026-03-09  
**Test Account:** `TestMyAi` / `TestAI`  
**Base URL:** `http://webservice.cnmtech.com:8080/hwsmart_ws`  
**Protocol:** HTTP GET (all endpoints use query string parameters)  
**Response Format:** JSON `{ "code": number, "msg": string, "data": any }`  
**Success Indicator:** `code >= 0`

---

## 1. Complete API Inventory

The manual documents **7 endpoints** (6 explicitly detailed + 1 referenced in Table of Contents but missing from the manual body).

| # | API Name | Endpoint | Purpose |
|---|----------|----------|---------|
| 1 | User Login | `/userLoginWeb` | Authenticate a user with username + password |
| 2 | Get Host (Gateway) List | `/getGatewayList` | Get all gateways/hosts under a user |
| 3 | Host (Gateway) Login | `/gatewayLogin` | Log in to a specific online gateway |
| 4 | Get Device List | `/getDeviceList` | Get all devices under a logged-in gateway |
| 5 | Get Mode List | `/getModeList` | Get scene/mode list *(undocumented in manual body)* |
| 6 | Control Device | `/ctlDeviceWeb` | Control a device or trigger a scene mode |
| 7 | Get Room (Area) List | `/getAreaList` | Get all rooms/areas under a gateway |

### API Call Flow

```
userLoginWeb ──► getGatewayList ──► gatewayLogin ──► getDeviceList
                                                 ├──► getModeList
                                                 ├──► getAreaList
                                                 └──► ctlDeviceWeb
```

---

## 2. API Details — Parameters & Response Schemas

### 2.1 User Login — `/userLoginWeb`

| Parameter | Type | Description |
|-----------|------|-------------|
| `userName` | string | Registered username |
| `userPwd` | string | User password |
| `ip` | string | IP address of the accessing user |
| `prot` | string | Port of the accessing user |

**Response Data:** None (empty string).

---

### 2.2 Get Gateway List — `/getGatewayList`

| Parameter | Type | Description |
|-----------|------|-------------|
| `userName` | string | Logged-in username |

**Response Data (array):**

| Field | Type | Description |
|-------|------|-------------|
| `gatewayName` | string | Display name of the gateway |
| `gatewayIsOnline` | string | `"true"` / `"false"` — **NOTE: field may be omitted** |
| `gatewayId` | string | Unique gateway ID (numeric string) |
| `gatewayPwd` | string | Gateway password (numeric string) |

---

### 2.3 Gateway Login — `/gatewayLogin`

| Parameter | Type | Description |
|-----------|------|-------------|
| `userName` | string | Logged-in username |
| `gatewayId` | string | Gateway ID (from getGatewayList) |
| `gatewayPwd` | string | Gateway password (from getGatewayList) |
| `ip` | string | IP address of the accessing user |
| `port` | string | Port (**note: `port` here, not `prot`**) |

**Response Data:** None (empty string).

---

### 2.4 Get Device List — `/getDeviceList`

| Parameter | Type | Description |
|-----------|------|-------------|
| `hostId` | string | Gateway ID (same value as `gatewayId`) |

**Response Data (array):**

| Field | Type | Description |
|-------|------|-------------|
| `eleCode` | number | Device index/code |
| `eleAreaCode` | string | Room code where device is located |
| `eleName` | string | Device display name |
| `eleId` | string | Unique device ID (hex string) |
| `eleFactoryType` | number | Manufacturer type (always `112` in our data) |
| `eleStatus` | number | `0` = Off, `1` = On, `2` = Stop (**NOTE: field missing in actual response — see section 3**) |
| `eleType` | number | Device type code (see type table in section 4) |

---

### 2.5 Get Mode List — `/getModeList` *(UNDOCUMENTED)*

| Parameter | Type | Description |
|-----------|------|-------------|
| `hostId` | string | Gateway ID (assumed — same pattern) |

**Response Data:** Unknown schema — not documented. Returns HTTP 200 with empty body.

---

### 2.6 Control Device — `/ctlDeviceWeb`

| Parameter | Type | Description |
|-----------|------|-------------|
| `ctlType` | number | `1` = Control device, `2` = Control scene mode |
| `hostId` | string | Gateway ID |
| `eleId` | string | Device ID (`ctlType=1`) or Mode ID (`ctlType=2`) |
| `eleCmd` | number | `0` = Off, `1` = On, `2` = Stop |
| `userName` | string | Logged-in username |
| `ip` | string | IP address |
| `prot` | string | Port |

**Response Data:** None (empty string).

---

### 2.7 Get Room (Area) List — `/getAreaList`

| Parameter | Type | Description |
|-----------|------|-------------|
| `hostId` | string | Gateway ID |

**Response Data (array):**

| Field | Type | Description |
|-------|------|-------------|
| `areaCode` | number | Room code |
| `areaName` | string | Room display name |

---

## 3. Live Test Results (2026-03-09)

Tested with real credentials: `TestMyAi` / `TestAI`  
Gateway discovered: **"Casa AI"** (ID: `12189600584617164912`)

### 3.1 `/userLoginWeb` — WORKING

```
GET /userLoginWeb?userName=TestMyAi&userPwd=TestAI&ip=127.0.0.1&prot=8080
```

**HTTP 200** — Response:
```json
{"code":0,"msg":"登录成功","data":""}
```
`"登录成功"` = "Login successful"

**Verdict: FULLY WORKING**

---

### 3.2 `/getGatewayList` — WORKING

```
GET /getGatewayList?userName=TestMyAi
```

**HTTP 200** — Response:
```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {
      "gatewayName": "Casa AI",
      "gatewayId": "12189600584617164912",
      "gatewayPwd": "3834549556192289674"
    }
  ]
}
```

**Verdict: FULLY WORKING**  
**Note:** `gatewayIsOnline` field is NOT present in the response (documented but missing). This means we cannot check if a gateway is online before attempting login.

---

### 3.3 `/gatewayLogin` — RETURNS 500

```
GET /gatewayLogin?userName=TestMyAi&gatewayId=12189600584617164912&gatewayPwd=3834549556192289674&ip=127.0.0.1&port=8080
```

**HTTP 500** — Response:
```json
{
  "timestamp": "2026-03-09T09:49:23.313+00:00",
  "status": 500,
  "error": "Internal Server Error",
  "message": "",
  "path": "/hwsmart_ws/gatewayLogin"
}
```

**Verdict: ENDPOINT EXISTS BUT FAILS**  
Even with valid credentials and a real gateway ID, this returns 500. Possible causes:
- The gateway "Casa AI" may be offline
- The server has a bug handling this request
- Additional parameters may be required that aren't documented

**Note:** Despite gatewayLogin failing, the data APIs (getDeviceList, getAreaList) still work — they don't require a prior gatewayLogin call.

---

### 3.4 `/getDeviceList` — WORKING (65 devices returned)

```
GET /getDeviceList?hostId=12189600584617164912
```

**HTTP 200** — Response: `code: 0`, `msg: "success"`, **65 devices** returned.

**Full device list:**

| # | eleCode | eleName | eleId | eleAreaCode | eleType | eleFactoryType |
|---|---------|---------|-------|:-----------:|:-------:|:--------------:|
| 1 | 0 | Luce Tavolo | 70010005700a | 0 | 2 | 112 |
| 2 | 1 | acc ingresso | 70010005700b | 6 | 2 | 112 |
| 3 | 2 | cucina cottura | 70010005700c | 1 | 2 | 112 |
| 4 | 3 | Par Attrezzata | 700100057060 | 0 | 2 | 112 |
| 5 | 4 | acc centro | 70010005706a | 3 | 2 | 112 |
| 6 | 5 | acc far stanza | 70010005706b | 3 | 2 | 112 |
| 7 | 6 | faretti Dis | 70010005706c | 2 | 2 | 112 |
| 8 | 7 | b cam esterno | 70010004b70e | 4 | 2 | 112 |
| 9 | 8 | Luce far docc | 70010004b70f | 4 | 2 | 112 |
| 10 | 9 | Luc centr bagn | 70010004b710 | 4 | 2 | 112 |
| 11 | 10 | dev centro snx | 70010004b513 | 3 | 2 | 112 |
| 12 | 11 | Luce soppal | 70010004af73 | 3 | 2 | 112 |
| 13 | 12 | dev luc dextr | 70010004b5c3 | 3 | 2 | 112 |
| 14 | 13 | led cucina | 70010004b6b7 | 1 | 2 | 112 |
| 15 | 14 | insegna Bar | 70010004b6b6 | 0 | 2 | 112 |
| 16 | 15 | Tapp Camer | 7003000030aa | 0 | 14 | 112 |
| 17 | 16 | centro sogg | 70010005705e | 6 | 2 | 112 |
| 18 | 17 | lamp Floss | 70010005705f | 0 | 2 | 112 |
| 19 | 18 | spegni sogg | 700100057061 | 6 | 61 | 112 |
| 20 | 19 | spegni tutto | 70010005700d | 6 | 61 | 112 |
| 21 | 20 | Tavolo | 70010004b678 | 0 | 0 | 112 |
| 22 | 21 | Tap fin sog | 700300003074 | 0 | 60 | 112 |
| 23 | 22 | tapp balc CM | 700300003092 | 3 | 60 | 112 |
| 24 | 23 | Tap fin CM | 70030000309b | 3 | 60 | 112 |
| 25 | 24 | Finestra | 70030000308e | 4 | 8 | 112 |
| 26 | 25 | Luce antib | 700100056fc2 | 5 | 2 | 112 |
| 27 | 26 | Estrattore | 700100056fc4 | 5 | 25 | 112 |
| 28 | 27 | Luce | 70010004b580 | 7 | 2 | 112 |
| 29 | 28 | Specchio | 70010004adf2 | 5 | 2 | 112 |
| 30 | 29 | TV soggiorno | 700200259c00 | 0 | 30 | 112 |
| 31 | 30 | Dispensa | 70010004ac78 | 1 | 2 | 112 |
| 32 | 31 | Cucina Esterna | 70010004b677 | 9 | 2 | 112 |
| 33 | 32 | TV Terrazzo | 700200267100 | 0 | 31 | 112 |
| 34 | 33 | acc giorno | 70010004b676 | 0 | 61 | 112 |
| 35 | 34 | comod Laura | 70010004b514 | 3 | 2 | 112 |
| 36 | 35 | comd Gianni | 70010004b5c2 | 3 | 2 | 112 |
| 37 | 36 | dev .cen B G. | 70010004adf4 | 5 | 2 | 112 |
| 38 | 37 | centro Bagno G | 700100056fc3 | 5 | 2 | 112 |
| 39 | 38 | off bagno G. | 700100056fc5 | 5 | 61 | 112 |
| 40 | 39 | dev faret | 70010004b5c4 | 3 | 2 | 112 |
| 41 | 40 | Far 2 | 70010003ec1b | 8 | 2 | 112 |
| 42 | 41 | Luce specchio | 70010004ae2f | 4 | 2 | 112 |
| 43 | 42 | Ingres ufficio | 70010003ec1d | 8 | 61 | 112 |
| 44 | 43 | corridoio | 700100003c0a | 8 | 2 | 112 |
| 45 | 44 | Ripostigl | 70010000a084 | 8 | 2 | 112 |
| 46 | 45 | TV Box | 700200259c02 | 1 | 31 | 112 |
| 47 | 46 | mydomotics | 700100003d42 | 8 | 2 | 112 |
| 48 | 47 | Far 1 | 70010003ec1a | 8 | 2 | 112 |
| 49 | 48 | ufficio ing. | 70010003ec1c | 8 | 61 | 112 |
| 50 | 49 | Bagno | 700100009580 | 8 | 2 | 112 |
| 51 | 50 | dev corr bag | 700100009582 | 8 | 2 | 112 |
| 52 | 51 | dev cuc sogg | 70010004b6b8 | 0 | 2 | 112 |
| 53 | 52 | Clima | 700200259c01 | 0 | 29 | 112 |
| 54 | 53 | Clima Letto | 700200248300 | 3 | 29 | 112 |
| 55 | 54 | Musica | 700200267101 | 0 | 32 | 112 |
| 56 | 55 | Amplificatore | 700200267102 | 0 | 33 | 112 |
| 57 | 56 | Prova 1 | 700a00001014 | 8 | 23 | 112 |
| 58 | 57 | Prova 2 | 700a00000d41 | 8 | 23 | 112 |
| 59 | 58 | Prova 3 | 700a00001010 | 8 | 23 | 112 |
| 60 | 59 | Dev led | 70010004ac76 | 1 | 2 | 112 |
| 61 | 60 | dev far b ca | 70010004b512 | 3 | 2 | 112 |
| 62 | 61 | d corr uff mY | 700100003d40 | 8 | 2 | 112 |
| 63 | 62 | Prova 4 | 700a00001013 | 8 | 23 | 112 |
| 64 | 63 | Prova 5 | 700a00001005 | 8 | 23 | 112 |
| 65 | 64 | dimmerT2 | 70010003f474 | 0 | 69 | 112 |

**Verdict: FULLY WORKING**  
**Note:** `eleStatus` field documented in the manual is NOT present in the actual response. Device on/off state is not returned by this endpoint.

---

### 3.5 `/getModeList` — RETURNS EMPTY

```
GET /getModeList?hostId=12189600584617164912
```

**HTTP 200** — Response body: *(completely empty — no JSON, no text)*

**Verdict: ENDPOINT EXISTS BUT RETURNS NO DATA**  
Either there are no modes/scenes configured, or the endpoint is broken, or it needs additional parameters. Cannot determine schema.

---

### 3.6 `/ctlDeviceWeb` — NOT TESTED (requires live gateway)

We did not send a control command because:
- The gateway login (`/gatewayLogin`) returned 500 — the gateway may be offline
- Sending a control command to an offline gateway could produce misleading results
- We don't want to accidentally toggle real devices without confirmation

**Verdict: ENDPOINT EXISTS (confirmed in previous test), NEEDS LIVE GATEWAY TO TEST**

---

### 3.7 `/getAreaList` — WORKING (13 rooms returned)

```
GET /getAreaList?hostId=12189600584617164912
```

**HTTP 200** — Response:
```json
{
  "code": 0,
  "msg": "success",
  "data": [
    {"areaCode": 0, "areaName": "Soggiorno"},
    {"areaCode": 0, "areaName": "Cucina"},
    {"areaCode": 0, "areaName": "disimp notte"},
    {"areaCode": 0, "areaName": "Camera da letto"},
    {"areaCode": 0, "areaName": "Bagno in camera"},
    {"areaCode": 0, "areaName": "Bagno Gianni"},
    {"areaCode": 0, "areaName": "Ingresso"},
    {"areaCode": 0, "areaName": "terraz Akim"},
    {"areaCode": 0, "areaName": "ufficio"},
    {"areaCode": 0, "areaName": "Terrazzo Pan"},
    {"areaCode": 0, "areaName": "Cameretta"},
    {"areaCode": 0, "areaName": "studio"},
    {"areaCode": 0, "areaName": "ingresso"}
  ]
}
```

**Verdict: WORKING BUT BUGGY**

**BUG: All `areaCode` values are `0`.** The docs say each room should have a unique code, and devices reference area codes 0–9 in their `eleAreaCode` field. The server is not returning distinct area codes, making it impossible to map devices to rooms using this response alone.

**Expected mapping (based on device `eleAreaCode` values and room order):**

| Index (position) | areaName | Expected areaCode |
|:-:|----------|:--:|
| 0 | Soggiorno (Living Room) | 0 |
| 1 | Cucina (Kitchen) | 1 |
| 2 | disimp notte (Night hallway) | 2 |
| 3 | Camera da letto (Bedroom) | 3 |
| 4 | Bagno in camera (En-suite bathroom) | 4 |
| 5 | Bagno Gianni (Gianni's bathroom) | 5 |
| 6 | Ingresso (Entrance) | 6 |
| 7 | terraz Akim (Akim terrace) | 7 |
| 8 | ufficio (Office) | 8 |
| 9 | Terrazzo Pan (Pan terrace) | 9 |
| 10 | Cameretta (Small bedroom) | ? |
| 11 | studio (Study) | ? |
| 12 | ingresso (entrance - duplicate?) | ? |

---

## 4. Device Type Dictionary (Reverse-Engineered from Data)

The API returns numeric `eleType` codes but no lookup table. Based on device names and Italian context:

| eleType | Count | Likely Meaning | Example Devices |
|:-------:|:-----:|----------------|-----------------|
| 0 | 1 | Generic / Unknown | Tavolo |
| 2 | 38 | **Light / Switch** | Luce Tavolo, faretti Dis, led cucina |
| 8 | 1 | **Window / Shutter** | Finestra |
| 14 | 1 | **Shutter / Blind** | Tapp Camer |
| 23 | 5 | **Test / Probe device** | Prova 1–5 |
| 25 | 1 | **Extractor / Fan** | Estrattore |
| 29 | 2 | **Climate / AC** | Clima, Clima Letto |
| 30 | 1 | **TV** | TV soggiorno |
| 31 | 2 | **TV Box / Media** | TV Terrazzo, TV Box |
| 32 | 1 | **Music Player** | Musica |
| 33 | 1 | **Amplifier** | Amplificatore |
| 60 | 3 | **Curtain / Blind motor** | Tap fin sog, tapp balc CM, Tap fin CM |
| 61 | 6 | **Group OFF / All-off button** | spegni sogg, spegni tutto, acc giorno |
| 69 | 1 | **Dimmer** | dimmerT2 |

---

## 5. Summary — API Status Dashboard

| # | API | Status | HTTP | Data Returned |
|---|-----|--------|:----:|---------------|
| 1 | `/userLoginWeb` | **WORKING** | 200 | Login confirmed (`code: 0`) |
| 2 | `/getGatewayList` | **WORKING** | 200 | 1 gateway: "Casa AI" |
| 3 | `/gatewayLogin` | **FAILING (500)** | 500 | Server error — gateway possibly offline |
| 4 | `/getDeviceList` | **WORKING** | 200 | **65 devices** with names, types, area codes |
| 5 | `/getModeList` | **EMPTY** | 200 | Empty body — no modes or broken |
| 6 | `/ctlDeviceWeb` | **NOT TESTED** | — | Skipped (gateway offline) |
| 7 | `/getAreaList` | **WORKING (BUGGY)** | 200 | **13 rooms** but all `areaCode = 0` (bug) |

### Overall: 4 of 7 APIs return useful data. The server is live and responsive.

---

## 6. Data Available for Our Database

### What we CAN populate right now:

| Entity | Count | Source | Notes |
|--------|:-----:|--------|-------|
| Users | 1 | userLoginWeb | Login only, no profile data |
| Gateways | 1 | getGatewayList | "Casa AI" — online status unknown |
| Devices | 65 | getDeviceList | Names, IDs, types, area assignments |
| Rooms | 13 | getAreaList | Names only — area codes are all 0 (bug) |
| Device-Room mapping | partial | getDeviceList `eleAreaCode` | Works if we use array index as area code |
| Modes/Scenes | 0 | getModeList | Empty response |

### What we CANNOT get from these APIs:

- **Device current state** — `eleStatus` is documented but not returned in actual responses
- **Modes/Scenes** — getModeList returns nothing
- **Device control** — ctlDeviceWeb not testable (gateway offline)
- **User profile details** — only login validation, no user data
- **Device type names** — only numeric codes, no official lookup table
- **Room codes** — getAreaList bug returns all codes as 0
- **Gateway online status** — `gatewayIsOnline` field not returned

---

## 7. Issues to Raise with Client / Huawei Backend Team

### Critical Issues

1. **`/gatewayLogin` returns 500** with valid credentials — is the "Casa AI" gateway online? Is there a different login flow?
2. **`/getAreaList` bug** — all `areaCode` values returned as `0` instead of unique codes (0, 1, 2, 3...). This breaks device-to-room mapping.
3. **`/getDeviceList` missing `eleStatus`** — the documented `eleStatus` field (0=Off, 1=On, 2=Stop) is not in the response. How do we get device state?
4. **`/getModeList` returns empty body** — is this because no modes exist, or is the endpoint broken? What is the response schema?

### Documentation Issues

5. **Inconsistent parameter names**: `prot` (userLoginWeb, ctlDeviceWeb) vs `port` (gatewayLogin)
6. **`gatewayIsOnline` not returned** in getGatewayList response despite being documented
7. **Get Mode List section missing** from the manual body (only in Table of Contents)
8. **No device type reference table** — what do eleType values 0, 2, 8, 14, 23, 25, 29, 30, 31, 32, 33, 60, 61, 69 mean?

### Security / Architecture Concerns

9. **No auth tokens** — APIs use plain `userName` as query param with no session/token security
10. **HTTP only** — all traffic is plaintext on port 8080, no HTTPS
11. **Chinese error messages** — server returns Chinese (`"密码错误"`, `"登录成功"`) not the English shown in docs
