# AuctioX Global - aaPanel VPS Deployment & Bare React Native Guide

This guide has been customized for your deployment environment: **aaPanel VPS webserver**, **Bare React Native** (iOS & Android) mobile configuration, project renaming details, and system dashboard authentication.

---

## 1. aaPanel VPS Installation & Setup Guide

aaPanel provides a powerful web UI to manage applications. Follow these steps to configure PostgreSQL, Redis, Node, PM2, and Nginx reverse proxies via the aaPanel GUI and terminal.

```mermaid
graph TD
    aaPanelUI["aaPanel Web Panel"] --> AppStore["App Store: Install Nginx, PG, Redis, PM2"]
    AppStore --> NodeConfig["Configure Node Project in Node Manager"]
    NodeConfig --> ReverseProxy["Setup Reverse Proxy & WebSocket Upgrades"]
```

### Step 1: Install Required Core Software
Log into your aaPanel Dashboard, go to the **App Store** tab, and install:
1.  **Nginx** (any stable version, e.g. 1.22 or 1.24)
2.  **PostgreSQL Manager**
3.  **Redis**
4.  **PM2 Manager** (includes Node.js version manager)

### Step 2: Configure Databases via aaPanel UI
*   **PostgreSQL**:
    1.  Open the PostgreSQL Manager from App Store/Databases.
    2.  Click **Add Database**.
    3.  Set database name to `auctiox`, database user to `postgres`, and copy the generated secure password.
    4.  Set permission to **Localhost** (or specify your private VPC CIDR if hosting databases on a separate VPS).
*   **Redis**:
    1.  Go to App Store -> Redis -> Settings.
    2.  Go to the **Configuration** tab. Find `requirepass` and set a secure password (e.g. `requirepass your_redis_secure_password`).
    3.  Click **Save** and restart the Redis service.

### Step 3: Deploy the Codebase & Build
SSH into your VPS as `root` and execute:
```bash
# Clone the repository to the standard web directory
git clone https://github.com/your-org/auctiox-global.git /www/wwwroot/auctiox
cd /www/wwwroot/auctiox

# Install dependencies using PM2 Manager Node environment
npm install

# Write your production .env configurations
cat <<EOT > .env
NODE_ENV=production
DATABASE_URL="postgresql://postgres:your_postgres_password@127.0.0.1:5432/auctiox?schema=public"
REDIS_URL="redis://:your_redis_secure_password@127.0.0.1:6379"
JWT_SECRET="generate-a-strong-64-character-jwt-signing-secret"
PORT=4000
EOT

# Generate Prisma DB models and migrate Postgres tables
npx prisma db push --schema=packages/database/prisma/schema.prisma

# Build the packages, backend, and frontend
npm run build --workspace=packages/common
npm run build --workspace=apps/backend
npm run build --workspace=apps/web
```

### Step 4: Configure Node Project in aaPanel Node Manager
1.  Go to aaPanel -> **Website** -> **Node project** -> **Add Node project**.
2.  Set settings:
    *   **Path**: `/www/wwwroot/auctiox`
    *   **Project Name**: `auctiox-backend`
    *   **Run command**: Select `npm` or point start script directly to `node apps/backend/dist/main.js`.
    *   **Port**: `4000`
    *   **User**: `www` (for security)
3.  Repeat for Next.js web client:
    *   **Project Name**: `auctiox-web`
    *   **Run command**: `npm run start --workspace=apps/web`
    *   **Port**: `3000`
4.  Ensure both show status **Running**.

### Step 5: Setup Reverse Proxy & SSL in aaPanel
1.  Under Node project list, click **Mapping** on the `auctiox-web` (port 3000) project. Input your domain `auctiox.com`. This automatically creates an Nginx server block.
2.  Click on the newly mapped website -> **SSL** -> Apply for a free **Let's Encrypt** SSL certificate. Enable **Force HTTPS**.
3.  Go to **Reverse proxy** -> **Add reverse proxy**:
    *   **Proxy Name**: `backend-api`
    *   **Target URL**: `http://127.0.0.1:4000`
    *   **Sent Domain**: `$host`
4.  To enable WebSocket upgrade headers (required for real-time bid synchronization), click **ConfigFile** next to the proxy configuration in aaPanel and ensure it contains the upgrade directives:
    ```nginx
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
    location /api {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    location /socket.io/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
    ```

---

## 2. Converting to a Bare React Native Mobile App

For maximum control, access to native compilation buffers, and low footprint, use the **React Native CLI (Bare Workflow)** instead of Expo.

### Step 1: Initialize Project
Open your development terminal and run:
```bash
npx react-native@latest init AuctioxMobile
cd AuctioxMobile
```

### Step 2: Install Native Modules
Install standard native dependencies for secure storage, biometric FaceID/TouchID checks, and WebSocket streams:
```bash
# Install keychain wrapper for secure JWT token encryption
npm install react-native-keychain

# Install socket client
npm install socket.io-client zustand

# Install native biometric auth module
npm install react-native-fingerprint-scanner --save

# Install native push notification modules
npm install @react-native-community/push-notification-ios @react-native-firebase/app @react-native-firebase/messaging
```

---

### Step 3: Configure Native iOS Platform
1.  **Configure Info.plist Permissions**:
    Add biometric and networking description strings in `ios/AuctioxMobile/Info.plist`:
    ```xml
    <key>NSFaceIDUsageDescription</key>
    <string>AuctioX requires FaceID authorization to confirm high-value bidding transactions.</string>
    ```
2.  **Install Pods**:
    ```bash
    cd ios && pod install && cd ..
    ```

---

### Step 4: Configure Native Android Platform
1.  **Configure AndroidManifest.xml**:
    Add biometric permissions in `android/app/src/main/AndroidManifest.xml`:
    ```xml
    <uses-permission android:name="android.permission.USE_BIOMETRIC" />
    <uses-permission android:name="android.permission.USE_FINGERPRINT" />
    ```
2.  **Update MainActivity.java / MainActivity.kt**:
    Biometrics challenge prompts on Android require configuring `FragmentActivity` as the context window:
    ```kotlin
    import android.os.Bundle;
    import com.facebook.react.ReactActivity;
    // Replace ReactActivity with ReactFragmentActivity to support biometrics prompts
    import com.facebook.react.ReactFragmentActivity;

    class MainActivity : ReactFragmentActivity() {
        override fun getMainComponentName(): String = "AuctioxMobile"
    }
    ```

---

### Step 5: Implement Secure Native Keychain Storage
Create `src/store/useNativeStore.ts` utilizing native hardware storage:
```typescript
import { create } from 'zustand';
import * as Keychain from 'react-native-keychain';

interface NativeState {
  token: string | null;
  user: any | null;
  balance: number;
  login: (token: string, user: any) => Promise<void>;
  logout: () => Promise<void>;
  setBalance: (amount: number) => void;
}

export const useNativeStore = create<NativeState>((set) => ({
  token: null,
  user: null,
  balance: 25000.0,

  login: async (token, user) => {
    // Encrypt and store token in native iOS Keychain / Android Keystore
    await Keychain.setGenericPassword('auth_token', token, {
      service: 'com.auctiox.auth'
    });
    set({ token, user });
  },

  logout: async () => {
    await Keychain.resetGenericPassword({ service: 'com.auctiox.auth' });
    set({ token: null, user: null });
  },

  setBalance: (balance) => set({ balance })
}));
```

---

### Step 6: Implement Native Biometrics Bid Authenticator
Create `src/utils/biometrics.ts` to call iOS FaceID / Android biometric prompts:
```typescript
import FingerprintScanner from 'react-native-fingerprint-scanner';
import { Alert } from 'react-native';

export async function authenticateNativeBid(): Promise<boolean> {
  try {
    const isSensorAvailable = await FingerprintScanner.isSensorAvailable();
    if (!isSensorAvailable) return true; // Sensor absent, fallback to password

    await FingerprintScanner.authenticate({
      description: 'Authorize your bid payment lock',
      fallbackPromptTitle: 'Enter Passcode'
    });
    
    FingerprintScanner.release();
    return true;
  } catch (error: any) {
    FingerprintScanner.release();
    Alert.alert('Authentication Failed', error.message || 'Biometric verification unsuccessful.');
    return false;
  }
}
```

---

### Step 7: Build and Run
Ensure your local environment paths are configured (Xcode/Cocoapods for iOS, Android Studio SDKs for Android):

*   **Run iOS Simulator**:
    ```bash
    npx react-native run-ios
    ```
*   **Run Android Emulator**:
    ```bash
    npx react-native run-android
    ```
*   **Production Release compiles**:
    *   **iOS**: Run product archive inside Xcode (`Product` -> `Archive`).
    *   **Android**: Run `cd android && ./gradlew bundleRelease` to generate optimized `.aab` bundles.

---

## 3. Project Renaming Guide (Web & Mobile)

To change the project name from **AuctioX** to your preferred branding:

### A. Web Front-End (Next.js) & Backend (NestJS)
1.  **package.json Workspace Renaming**:
    *   Open `/package.json` and change the root `"name": "auctiox-monorepo"` to your desired name (e.g. `"mybrand-monorepo"`).
    *   Update individual package configurations at `/apps/web/package.json` and `/apps/backend/package.json` similarly.
2.  **HTML Layout Logos & UI Metadata**:
    *   In `/apps/web/src/app/layout.tsx`, replace header strings:
        ```tsx
        // Change AUCTIOX string
        AUCTIO<span className="text-brand-500">X</span>
        ```
    *   Update SEO meta page titles and copyright string in the footer.

### B. Mobile App (Bare React Native)
1.  **Android Shell Renaming**:
    *   **App User Display Name**: Open `/Mobile Apps/android/app/src/main/res/values/strings.xml` and change the `app_name` string value:
        ```xml
        <string name="app_name">MyBrand</string>
        ```
    *   **App Package Bundle ID**: To change the package name (e.g., from `com.auctioxmobile` to `com.mybrand.app`), rename the folder structure under `/Mobile Apps/android/app/src/main/java/com/auctioxmobile/` to match `/com/mybrand/app/` and update references in `AndroidManifest.xml` and `build.gradle`.
2.  **iOS App Renaming**:
    *   **Display Name**: Open `/Mobile Apps/ios/AuctioxMobile/Info.plist` and modify the `CFBundleDisplayName` value:
        ```xml
        <key>CFBundleDisplayName</key>
        <string>MyBrand</string>
        ```
    *   **Bundle Identifier**: Open the project folder in Xcode, select the main Target -> General, and modify the **Bundle Identifier** field (e.g., to `com.mybrand.app`).

---

## 4. User and Admin Dashboard Login Guide

The platform uses Role-Based Access Control (RBAC). Here is how to authenticate as different roles on the web client:

### A. Customer Interfaces (Guest, Buyer, and Seller)
1.  Open the web client at [http://localhost:3000](http://localhost:3000).
2.  Click **Quick Sign In** in the top-right navbar corner. This logs you in as a mock user (`Elena Rostova`) with `UserRole.SUPERADMIN` and seeds a starting balance of `$25,000.00`.
3.  **To Test Live Bids**: Open a live auction page (e.g., Patek Philippe watch). Submit bid amounts. The wallet balance updates in real-time, and logs appear in the bidding stream.
4.  **To List Products as a Seller**: Navigate to the **Seller Studio** ([http://localhost:3000/dashboard](http://localhost:3000/dashboard)). Enter the title, select a category, and click **✨ Draft via AI description** to generate descriptions. Click **Configure and Activate** to list it.

### B. Admin & Moderator Console
1.  Click **Admin Console** in the top-right navbar ([http://localhost:3000/admin](http://localhost:3000/admin)).
2.  This panel displays system analytics logs streamed from ClickHouse and the **AI Anomaly Monitor Queue**.
3.  **Moderating Bids**: Bids flagged by the AI fraud model appear here (e.g. `SnyperBot_2000`). Click **Ban User** or **Dismiss** to moderate accounts instantly.
