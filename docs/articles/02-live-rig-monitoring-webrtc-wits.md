# Watching a drilling rig from a browser: live video and WITS telemetry

*By Farhad Navayazdan — Senior Software Engineer, Muscat, Oman*

A rig is often hundreds of kilometres from the people who need to see it. They want two things at the same moment: what the cameras see, and what the instruments read. At [Esbaar](https://farh.ad/work/esbaar) in Muscat I work on industrial web platforms for oil and gas operators in Oman, and one of them does exactly this: live rig monitoring with WebRTC video and WITS drilling telemetry, shown together in a web browser.

This article explains how the parts fit, and why each one was chosen.

## Two streams with different needs

Video and telemetry look like one feature to the user. For the engineer they are opposite problems.

| | Video | Telemetry |
|---|---|---|
| Size | Large | Small |
| A lost piece | Acceptable: the next frame replaces it | Not acceptable: a missing value can hide an event |
| Delay | Must be very low | Must be low, and in order |
| History | Rarely needed live | Needed: operators scroll back |

One transport cannot serve both well. So the platform uses two.

## Video: WebRTC

WebRTC was made for calls between browsers, and that is what makes it right for monitoring: it is built to keep delay low. Where a classic streaming protocol buffers several seconds to stay smooth, WebRTC prefers to drop a frame and stay live. For a control room, a live picture with a small glitch is better than a perfect picture that is ten seconds old.

Rig sites also have weak and changing links. WebRTC adapts the bitrate to the link it finds. A large part of the work is video optimization: choosing resolution and bitrate so the picture stays useful when the link is poor, and making sure a reconnect is automatic and fast.

## Telemetry: WITS over Socket.IO

WITS, the Wellsite Information Transfer Specification, is the long-standing format that rig equipment uses to send drilling data: depth, pressures, weights, rates and many more values, as a steady stream of records.

The platform reads that stream, parses it, and sends the values to the browser through Socket.IO. Socket.IO runs on WebSockets and adds what a real deployment needs: automatic reconnection, rooms, and a fallback when a network blocks WebSockets. A dashboard subscribes only to the rig it shows, so a browser never receives data it does not display.

## The dashboard is where it becomes useful

Raw numbers and a video tile are not yet a monitoring tool. I redesigned the operational dashboards in React with these rules:

- **Stale data must look stale.** If a value has not changed because the link is down, the operator must see that at once. A frozen number that looks live is dangerous.
- **Update what changed.** Telemetry arrives many times per second. Drawing the whole screen again for each record wastes the browser and the operator's laptop battery.
- **One screen, one job.** A driller, a supervisor and an engineer in the office do not need the same view.

## The platform around it

The same family of platforms covers drone operations, permitting and data processing. The stack is Rust, Next.js and FastAPI, with PostgreSQL and PostGIS for the spatial data. Python services and Next.js interfaces handle industrial data ingestion, video workflows and enterprise AI applications. Storage is S3-compatible, and deployment runs on Docker and k3s, a light Kubernetes that suits sites with limited hardware.

Part of my work was to refactor and optimize the existing industrial software, to lower its resource use and make it easier to maintain. On edge hardware at a site, every saved megabyte matters.

## What I would tell a team that starts this today

1. Treat video and data as two systems that meet only in the user interface.
2. Design for the bad link first. The good link will take care of itself.
3. Show the age of every value.
4. Keep the edge software small. You cannot easily drive to the rig to restart it.

I build real-time and industrial software for companies in Oman and remotely. More on the [software development page](https://farh.ad/services/software-development-oman), or write to hi@farhad.work.
