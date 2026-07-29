# CHMR live stream — self-hosting manual

**Audience:** the system administrator who will run CHMR's streaming server.

**Assumption:** CHMR hosts the stream itself, on its own server, rather than on a managed
provider. Everything below assumes you have root on a Linux box and control of DNS.

**Goal:** serve the station's live audio at a stable, secure address —

```
https://stream.chmr.ca/live128
```

— replacing the current `http://192.99.14.49:9005/live128`.

---

## 1. Why HTTPS is non-negotiable

The new chmr.ca is served over HTTPS and will contain an in-page player (press play, audio
starts, no new tab). Browsers block a secure page from loading audio over plain `http://`.
This is *mixed content* blocking; it is enforced by every modern browser and cannot be
disabled by the site.

One nuance that causes confusion: **clicking a link that navigates away to an `http://`
address still works.** That is why the current site's CHMR logo image — which links to
`http://192.99.14.49:9005/live128` with `target="_blank"` — plays fine today. Navigation is
exempt from mixed-content rules; loading audio *inside* a page is not.

So "but listening works right now" is true and irrelevant: it works because it throws the
listener into a blank tab with a raw audio URL, which is exactly what the new player replaces.

(For the record, the homepage's red **"CHMR ON-LINE"** button is written protocol-relative,
`//192.99.14.49:9005/live128`. On the HTTPS site that resolves to `https://` against a port
with no TLS, so that button is genuinely broken today.)

---

## 2. What you are reproducing

Measured from the existing public stream, so the new server matches listener expectations:

| Property | Current value | Keep? |
|---|---|---|
| Software | Icecast 2.4.4 | Yes — current stable |
| Mount point | `/live128` | **Yes — keep the name**, existing links and radio directories use it |
| Codec / bitrate | MP3 (`audio/mpeg`), 128 kbps | Yes |
| Stream name | `CHMR-FM 93.5 HighSpeed` | Tidy up if you like |
| Description | `Campus and Community Radio` | Yes |
| Observed listeners | 7 concurrent, peak 50 | Size for 150+ |
| `hostname` setting | `example.com` ← **default, never configured** | **Fix** |
| Admin contact | `icemaster@localhost` ← default | **Fix** |
| Now-playing metadata | **None sent** — no track titles | Fix if you want "now playing" |
| CORS headers | None | Add |

Keeping the mount name `/live128` matters. It appears in listener bookmarks, in radio
aggregator directories, and in any tuner app someone has saved. Changing it strands them.

---

## 3. Sizing the server

Icecast is cheap on CPU and RAM — it copies bytes. **Bandwidth is the only real constraint.**

At 128 kbps each listener consumes **16 KB/s**:

| Concurrent listeners | Throughput | Sustained 24/7 transfer |
|---|---|---|
| 10 | 1.28 Mbps | ~415 GB / month |
| 50 (current peak) | 6.4 Mbps | ~2.1 TB / month |
| 100 | 12.8 Mbps | ~4.1 TB / month |
| 250 | 32 Mbps | ~10.4 TB / month |

Those are worst-case figures assuming every listener is connected every second of the month;
real usage is far lower. But size the *uplink* for the peak, and check the host's monthly
transfer allowance against the table — this is the line item that surprises people.

**Hardware:** 1 vCPU and 1 GB RAM comfortably serves several hundred MP3 listeners. Do not
over-provision CPU; provision network.

**Placement:** put the server near the listeners (Canada/US East for CHMR). Latency does not
matter much for a buffered stream, but transit cost and packet loss do.

---

## 4. Prerequisites

- A Linux server with a static public IP (examples below use Debian/Ubuntu).
- Root or `sudo`.
- Control of CHMR's DNS. **DNS is at easyDNS** (`nirvana/motorhead/rush.easydns.*`).
- The playout/encoder machine that will feed the stream, and its public IP if you intend to
  restrict source connections.

---

## 5. Step 1 — DNS

Create an A record pointing at the new server:

```
stream.chmr.ca.    A    <new-server-ip>    TTL 300
```

We confirmed `stream.chmr.ca`, `radio.chmr.ca` and `listen.chmr.ca` are all unregistered, so
any is available. Use a low TTL (300s) until cutover is finished, then raise it to 3600.

> ⚠️ **Do not touch the MX records.** CHMR's email is hosted separately at easyDNS
> (`mx-caprica.easydns.com`). Editing those records breaks station email. You are only adding
> one A record.

Verify before continuing — Let's Encrypt will fail if DNS has not propagated:

```bash
dig +short stream.chmr.ca
```

---

## 6. Step 2 — Install Icecast

```bash
sudo apt update
sudo apt install icecast2
```

The Debian package prompts for hostname and passwords during install. You can accept anything;
the next step replaces the config. Paths on Debian/Ubuntu:

| Purpose | Path |
|---|---|
| Config | `/etc/icecast2/icecast.xml` |
| Logs | `/var/log/icecast2/` |
| Service | `systemctl {start,stop,status} icecast2` |
| Runs as | user `icecast2`, group `icecast` |

---

## 7. Step 3 — Configure Icecast

Replace `/etc/icecast2/icecast.xml`. This config assumes **TLS is handled by a reverse proxy**
(Step 4, Option A), so Icecast listens only on localhost.

```xml
<icecast>
    <location>St. John's, Newfoundland, Canada</location>
    <admin>tech@chmr.ca</admin>
    <hostname>stream.chmr.ca</hostname>

    <limits>
        <!-- Raise well above expected peak; each listener is one client. -->
        <clients>500</clients>
        <sources>4</sources>
        <queue-size>524288</queue-size>
        <client-timeout>30</client-timeout>
        <header-timeout>15</header-timeout>
        <source-timeout>10</source-timeout>
        <!-- Sends a small buffer on connect so playback starts promptly
             instead of stalling for a second or two. -->
        <burst-on-connect>1</burst-on-connect>
        <burst-size>65536</burst-size>
    </limits>

    <authentication>
        <!-- CHANGE ALL OF THESE. Never leave the default "hackme". -->
        <source-password>REPLACE_source_password</source-password>
        <relay-user>relay</relay-user>
        <relay-password>REPLACE_relay_password</relay-password>
        <admin-user>admin</admin-user>
        <admin-password>REPLACE_admin_password</admin-password>
    </authentication>

    <listen-socket>
        <port>8000</port>
        <!-- Localhost only: the reverse proxy is the sole public entry point. -->
        <bind-address>127.0.0.1</bind-address>
    </listen-socket>

    <mount type="normal">
        <mount-name>/live128</mount-name>
        <stream-name>CHMR-FM 93.5</stream-name>
        <stream-description>Campus and Community Radio — St. John's, Newfoundland</stream-description>
        <stream-url>https://www.chmr.ca</stream-url>
        <genre>Campus/Community</genre>
        <bitrate>128</bitrate>
        <type>audio/mpeg</type>
        <public>1</public>
        <charset>UTF-8</charset>

        <!-- If the encoder drops, send listeners here instead of disconnecting them. -->
        <fallback-mount>/holding.mp3</fallback-mount>
        <fallback-override>1</fallback-override>

        <!-- Lets the website read metadata from the browser. See Step 7. -->
        <http-headers>
            <header name="Access-Control-Allow-Origin" value="*" />
        </http-headers>
    </mount>

    <fileserve>1</fileserve>

    <paths>
        <basedir>/usr/share/icecast2</basedir>
        <logdir>/var/log/icecast2</logdir>
        <webroot>/usr/share/icecast2/web</webroot>
        <adminroot>/usr/share/icecast2/admin</adminroot>
        <alias source="/" destination="/status.xsl"/>
    </paths>

    <logging>
        <accesslog>access.log</accesslog>
        <errorlog>error.log</errorlog>
        <loglevel>3</loglevel>   <!-- 3 = info; drop to 2 (warn) once stable -->
        <logsize>10000</logsize>
        <logarchive>1</logarchive>
    </logging>

    <security>
        <chroot>0</chroot>
        <changeowner>
            <user>icecast2</user>
            <group>icecast</group>
        </changeowner>
    </security>
</icecast>
```

Enable the service:

```bash
sudo sed -i 's/^ENABLE=false/ENABLE=true/' /etc/default/icecast2   # Debian only
sudo systemctl enable --now icecast2
sudo systemctl status icecast2
```

### The fallback mount

`<fallback-mount>/holding.mp3</fallback-mount>` is worth setting up properly. Without it,
listeners are hard-disconnected the instant the encoder hiccups, and their players will not
reconnect on their own. With it they hear a holding loop and stay connected.

Create a looping MP3 (a station ID, or music) and point Icecast at it as a file mount:

```bash
sudo cp holding.mp3 /usr/share/icecast2/web/holding.mp3
sudo chown icecast2:icecast /usr/share/icecast2/web/holding.mp3
```

---

## 8. Step 4 — TLS

### Option A — reverse proxy (recommended)

Certificates renew themselves, you get HTTP/2 and easy header control, and Icecast never
faces the internet directly. **Caddy** is the least error-prone choice.

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
  | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
  | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install caddy
```

`/etc/caddy/Caddyfile`:

```caddyfile
stream.chmr.ca {
    encode zstd gzip

    reverse_proxy 127.0.0.1:8000 {
        # CRITICAL: disables response buffering.
        # Without this the proxy tries to buffer an endless stream and
        # listeners get stuttering, long startup delays, or silence.
        flush_interval -1
    }

    header {
        Access-Control-Allow-Origin *
        -Server
    }
}
```

```bash
sudo systemctl reload caddy
```

Caddy obtains the certificate on first request and renews automatically. Nothing else to do.

**nginx equivalent**, if you already run nginx:

```nginx
server {
    listen 443 ssl;
    http2 on;
    server_name stream.chmr.ca;

    ssl_certificate     /etc/letsencrypt/live/stream.chmr.ca/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/stream.chmr.ca/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

        # Essential for a continuous stream.
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 24h;
        proxy_send_timeout 24h;

        add_header Access-Control-Allow-Origin * always;
    }
}
```

Get the certificate with `sudo certbot --nginx -d stream.chmr.ca`.

### Option B — native Icecast TLS

Only if you do not want a proxy. Icecast terminates TLS itself, but it needs the certificate
and private key **concatenated into a single PEM**, and it has no renewal automation. This is
the classic Icecast footgun — the cert renews, Icecast keeps serving the old one, and the
stream breaks 90 days later.

Change the listen sockets:

```xml
<listen-socket>
    <port>8000</port>
    <bind-address>127.0.0.1</bind-address>
</listen-socket>
<listen-socket>
    <port>8443</port>
    <ssl>1</ssl>
</listen-socket>
```

and add to `<paths>`:

```xml
<ssl-certificate>/etc/icecast2/certs/stream.chmr.ca.pem</ssl-certificate>
```

Build the combined file and wire it to renewal:

```bash
sudo mkdir -p /etc/icecast2/certs
sudo tee /usr/local/bin/icecast-cert-deploy >/dev/null <<'EOF'
#!/bin/bash
set -euo pipefail
DOMAIN=stream.chmr.ca
OUT=/etc/icecast2/certs/$DOMAIN.pem
cat /etc/letsencrypt/live/$DOMAIN/fullchain.pem \
    /etc/letsencrypt/live/$DOMAIN/privkey.pem > "$OUT"
chown icecast2:icecast "$OUT"
chmod 640 "$OUT"
systemctl reload icecast2
EOF
sudo chmod +x /usr/local/bin/icecast-cert-deploy

sudo certbot certonly --standalone -d stream.chmr.ca \
     --deploy-hook /usr/local/bin/icecast-cert-deploy
```

The Icecast user **must be able to read** that file or you get `Invalid cert file` in
`error.log` and TLS silently does not come up. The resulting URL is
`https://stream.chmr.ca:8443/live128` — note the port.

---

## 9. Step 5 — Firewall

With the reverse proxy (Option A), only 80 and 443 should be public. Icecast on 8000 is bound
to localhost and unreachable from outside.

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

Source connections come *in* to Icecast. If the encoder connects from a fixed IP, restrict it
rather than exposing the source port publicly — with Option A the encoder should connect to
the proxy over HTTPS, or over the local network / a VPN if it is on the same site.

---

## 10. Step 6 — Point the encoder at the new server

Whatever feeds the stream today (playout software, hardware encoder, autoDJ) needs:

| Setting | Value |
|---|---|
| Server type | Icecast 2 |
| Host | `stream.chmr.ca` |
| Port | `443` (via proxy) or `8000` (direct/local) |
| Mount | `/live128` |
| Username | `source` |
| Password | the `<source-password>` from Step 3 |
| Format | MP3, 128 kbps, 44.1 kHz, stereo |

Confirm the source connected:

```bash
curl -s http://127.0.0.1:8000/status-json.xsl | jq .
sudo tail -f /var/log/icecast2/error.log
```

---

## 11. Step 7 — Now-playing metadata

The current stream **sends no track titles**. If the new website should display what is
playing, the encoder has to send it — Icecast only relays what it receives.

- **Playout software** (RadioDJ, SAM, Rivendell, LibreTime, mAirList): enable "send song
  title / metadata updates" in the Icecast output settings.
- **Liquidsoap:** set `description` / metadata on the output.
- **Manual test:**

  ```bash
  curl -u admin:PASSWORD \
    "http://127.0.0.1:8000/admin/metadata?mount=/live128&mode=updinfo&song=Test%20Artist%20-%20Test%20Track"
  ```

Once working, `title` appears in `status-json.xsl` and the website can display it. The
`Access-Control-Allow-Origin` header from Step 3 is what lets the browser read it directly;
without it the site must proxy the request server-side.

Keep `<charset>UTF-8</charset>` on the mount, or accented and Cyrillic track titles arrive
mangled — CHMR airs French and Ukrainian programming, so this matters.

---

## 12. Verification

Run these from a machine **outside** the server.

```bash
# 1. TLS and the stream itself
curl -s -D - -o /dev/null --max-time 10 -r 0-1024 https://stream.chmr.ca/live128
```

Expect:

```
HTTP/2 200
content-type: audio/mpeg
icy-name: CHMR-FM 93.5
icy-br: 128
```

```bash
# 2. Certificate is valid (no -k flag — it must pass unaided)
curl -sI https://stream.chmr.ca/live128 >/dev/null && echo "cert OK"

# 3. Status endpoint and CORS
curl -s https://stream.chmr.ca/status-json.xsl | jq '.icestats.source'
curl -sI https://stream.chmr.ca/status-json.xsl | grep -i access-control

# 4. Sustained playback — should run without dropping
curl -s --max-time 60 https://stream.chmr.ca/live128 -o /dev/null -w '%{size_download} bytes\n'
```

Item 4 is the one that catches a misconfigured proxy. 60 seconds at 128 kbps should download
roughly **960 KB**. A few kilobytes means buffering is still enabled — revisit `flush_interval`
/ `proxy_buffering`.

**Finally, the browser test.** Open any HTTPS page, press F12, Console, and run:

```js
new Audio("https://stream.chmr.ca/live128").play()
```

Audio means done. A *Mixed Content* or certificate error means not done.

---

## 13. Cutover

Do not switch anything off first.

1. Stand the new server up and keep the existing `192.99.14.49:9005` stream running.
2. Point the encoder at **both** if it supports multiple outputs, or run an Icecast relay on
   the new box so both carry identical audio:

   ```xml
   <relay>
       <server>192.99.14.49</server>
       <port>9005</port>
       <mount>/live128</mount>
       <local-mount>/live128</local-mount>
       <on-demand>0</on-demand>
   </relay>
   ```

   A relay is the low-risk path: the new server mirrors the old one, so you can test the real
   audio at the real URL before moving the encoder.
3. Verify the new URL thoroughly (Section 12).
4. Give `https://stream.chmr.ca/live128` to the web team.
5. Move the encoder to the new server; drop the relay.
6. **Leave the old stream running for at least 30 days.** Listener bookmarks, aggregator
   directories and tuner apps still hold the old address. Where possible, leave a permanent
   redirect or holding loop announcing the new URL.
7. Update the station's entries in radio directories (TuneIn, Streema, the NCRA listing) to
   the new address.

---

## 14. Operations

**Logs.** `/var/log/icecast2/access.log` and `error.log`. Icecast rotates when `<logsize>` is
reached; the Debian package also ships a logrotate rule. Access logs contain listener IPs —
apply whatever retention policy the station is comfortable with.

**Listener counts.**

```bash
curl -s http://127.0.0.1:8000/status-json.xsl | jq '.icestats.source.listeners'
```

**Monitoring.** Alert on: the source disconnecting (a listener count that is fine while the
*source* is gone means everyone is hearing the fallback loop), certificate expiry, and disk
filling with logs. A simple uptime check should request the stream and assert
`content-type: audio/mpeg` — not merely that the port answers, since Icecast returns a
cheerful HTML status page even with no source connected.

**Backups.** `/etc/icecast2/icecast.xml` and the Caddyfile/nginx config. That is the entire
state — everything else is transient.

**Restart safely.** `systemctl reload icecast2` re-reads config without dropping listeners
where possible; `restart` disconnects everyone.

---

## 15. Hardening checklist

- [ ] All three default passwords changed (`source`, `relay`, `admin` — never `hackme`)
- [ ] `<hostname>` set to `stream.chmr.ca`, not `example.com`
- [ ] `<admin>` set to a real CHMR address, not `icemaster@localhost`
- [ ] Icecast bound to `127.0.0.1`, public access only through the proxy
- [ ] Firewall permits only 22, 80, 443
- [ ] Admin interface not reachable from the public internet (or IP-restricted at the proxy)
- [ ] Unattended security upgrades enabled
- [ ] Certificate auto-renewal **tested**, not merely configured (`certbot renew --dry-run`)

That last one deserves emphasis: a renewal that was never tested is the single most common
cause of a station going silent 90 days after a successful launch.

---

## 16. Troubleshooting

| Symptom | Likely cause |
|---|---|
| Connection times out over `https` | Nothing listening on 443, or firewall; check `systemctl status caddy` |
| `404` | Wrong mount name — it is `/live128`, with the leading slash |
| `Content-Type: text/html` instead of audio | You hit the Icecast status page; the source is not connected |
| Certificate warning in browser | Cert does not match the hostname, or only the leaf was deployed without the chain |
| Audio stutters / long startup delay | Proxy buffering still on — `flush_interval -1` or `proxy_buffering off` |
| Listeners dropped whenever the encoder blips | No `<fallback-mount>` configured |
| `Invalid cert file` in `error.log` | Combined PEM missing, malformed, or unreadable by the `icecast2` user |
| Accented/Cyrillic track titles look mangled | `<charset>` not set to UTF-8 on the mount |
| Source cannot connect | Wrong `source-password`, or mount already in use by a stale session |

---

## 17. Hand back to the web team

Once verified, send:

1. **The exact stream URL** — `https://stream.chmr.ca/live128` (include the port if you used
   native TLS on 8443).
2. **Whether now-playing metadata is being sent**, and whether `status-json.xsl` returns
   `Access-Control-Allow-Origin`.
3. **The fallback behaviour** — what listeners hear when the source drops, so the player can
   present it sensibly.

Item 1 alone unblocks the player.

---

## 18. Quick reference

```
Target URL:    https://stream.chmr.ca/live128
Mount:         /live128         (keep this name — existing links depend on it)
Format:        MP3 128 kbps, 44.1 kHz stereo
Icecast:       127.0.0.1:8000, TLS terminated by reverse proxy on 443
Config:        /etc/icecast2/icecast.xml
Logs:          /var/log/icecast2/{access,error}.log
Service:       systemctl {status,reload,restart} icecast2

DNS:           easyDNS — add A record stream.chmr.ca only
               ⚠ do NOT modify MX records (station email is hosted separately)

Being replaced:  http://192.99.14.49:9005/live128
                 (satcom.rfchosting.ca — Centova Cast; keep running 30 days post-cutover)
```
