# Architecture

## Overview
The TCP Proxy is designed to forward TCP traffic between a local listener and a remote target. It intercepts the data stream to provide logging, debugging features (Hex/ASCII dump), and chaos engineering capabilities (delay, packet drops).

## Components

```ascii
+----------------+      +----------------+      +----------------+
|     Client     | ---> |  Proxy Server  | ---> |  Remote Target |
|  (e.g., curl)  |      |   (Listener)   |      | (e.g., web)    |
+----------------+      +-------+--------+      +----------------+
                                |
                                v
                        +----------------+
                        |   Connection   |
                        |    Handler     |
                        +-------+--------+
                                |
                   +------------+-----------+
                   |                        |
             +-----+-----+            +-----+-----+
             |  Pipe A   |            |  Pipe B   |
             | (C -> S)  |            | (S -> C)  |
             +-----------+            +-----------+
                   |                        |
             +-----+-----+            +-----+-----+
             |   Logger  |            |   Logger  |
             | (Hex/Txt) |            | (Hex/Txt) |
             +-----------+            +-----------+
```

## Data Flow
1.  **Initialization**: The application starts via `cmd/root.go`, parsing CLI flags and initializing the `ProxyServer` with a configuration struct.
2.  **Listening**: `ProxyServer.Start()` creates a `net.Listener` (or `tls.Listener`) on the specified local address.
3.  **Acceptance**: The main loop accepts incoming TCP connections.
4.  **Handling**: Each connection spawns a `handleConnection` goroutine.
    *   **Chaos Check**: Before connecting to the remote, the handler checks if it should drop the connection or inject a delay based on configuration.
    *   **Dialing**: The handler connects to the remote target.
5.  **Piping**: Two `pipe` goroutines are started:
    *   Copy data from Client to Server.
    *   Copy data from Server to Client.
    *   Each read operation logs the data payload in Hex/ASCII format.
6.  **Termination**: If either side closes the connection or an error occurs, the channels signal the handler to close all resources.

## Design Decisions

### Concurrency Model
Go's lightweight goroutines are used for handling each connection (`handleConnection`) and for the bidirectional data transfer (`pipe`). This ensures the proxy can handle multiple concurrent connections efficiently without blocking.

### Error Handling
A channel-based error propagation mechanism (`errChan`) is used within the connection handler. If either direction of the pipe fails (EOF or network error), it signals the main handler to tear down the entire connection, preventing zombie sockets.

### Chaos Engineering
Chaos features (delay, drop) are injected early in the connection lifecycle (`handleConnection`) to simulate network instability before the backend connection is even established or data is transferred.

### Logging
`encoding/hex` is used for standard hexdumps, providing both byte-level transparency and human-readable ASCII, which is crucial for protocol debugging.
