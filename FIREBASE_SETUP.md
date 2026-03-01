# Firebase Setup Guide

Este documento explica cómo configurar Firebase para el backend de la aplicación.

## Estructura de Firestore

### Collections

#### 1. `devices`

Almacena los dispositivos registrados.

```
devices/{deviceId}
  - device_id: string (UUID)
  - created_at: timestamp
```

#### 2. `rooms`

Almacena las salas creadas.

```
rooms/{roomId}
  - name: string
  - description: string (opcional)
  - created_by: string (device_id del creador)
  - invite_code: string (7 caracteres, único)
  - score_edit_policy: "own" | "any"
  - max_members: number | null
  - member_count: number
  - created_at: timestamp
  - updated_at: timestamp
```

#### 3. `rooms/{roomId}/members` (Subcollection)

Miembros de cada sala.

```
rooms/{roomId}/members/{deviceId}
  - device_id: string
  - room_id: string
  - display_name: string | null
  - score: number
  - joined_at: timestamp
```

## Configuración del Proyecto Firebase

### 1. Crear Proyecto Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita Firestore Database en modo producción

### 2. Obtener Credenciales de Service Account

1. Ve a Project Settings → Service Accounts
2. Haz clic en "Generate new private key"
3. Descarga el archivo JSON con las credenciales
4. Extrae los siguientes valores del archivo JSON:
   - `project_id`
   - `private_key`
   - `client_email`

### 3. Configurar Variables de Entorno

Edita `api/.env` con tus credenciales:

```bash
DATABASE_PROVIDER=firebase

FIREBASE_PROJECT_ID=tu-proyecto-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@tu-proyecto.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nTu clave privada aquí\n-----END PRIVATE KEY-----\n"

PORT=3000
NODE_ENV=development
```

**Importante**: La clave privada debe incluir los saltos de línea `\n` y estar entre comillas dobles.

## Firestore Security Rules

Configura las siguientes reglas de seguridad en Firestore Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if device is registered
    function isRegisteredDevice(deviceId) {
      return exists(/databases/$(database)/documents/devices/$(deviceId));
    }

    // Devices collection - allow creation and read only
    match /devices/{deviceId} {
      allow create: if true;
      allow read: if true;
      allow update, delete: if false;
    }

    // Rooms collection
    match /rooms/{roomId} {
      allow read: if true; // Anyone can read rooms (for invite codes)
      allow create: if request.auth != null || isRegisteredDevice(request.resource.data.created_by);
      allow update: if request.auth != null || isRegisteredDevice(request.resource.data.created_by);
      allow delete: if false; // Prevent room deletion

      // Room members subcollection
      match /members/{deviceId} {
        allow read: if true; // Members can see all members
        allow create: if request.auth != null || isRegisteredDevice(deviceId);
        allow update: if request.auth != null || isRegisteredDevice(deviceId);
        allow delete: if request.auth != null || isRegisteredDevice(deviceId);
      }
    }
  }
}
```

**Nota**: Estas reglas permiten operaciones sin autenticación de Firebase Auth porque usamos autenticación basada en device ID en el backend. Para producción, considera implementar Firebase Auth.

## Índices de Firestore

Firestore creará automáticamente índices simples, pero para consultas compuestas necesitas crear índices manualmente:

### Índices Requeridos

1. **Rooms by invite_code**
   - Collection: `rooms`
   - Fields: `invite_code` (Ascending)

2. **Members by room and score**
   - Collection Group: `members`
   - Fields:
     - `room_id` (Ascending)
     - `score` (Descending)

Firestore te mostrará un enlace en la consola cuando intentes ejecutar una consulta que requiera un índice.

## Migración desde Supabase

Si estás migrando desde Supabase, sigue estos pasos:

### 1. Exportar Datos de Supabase

```sql
-- Export devices
COPY (SELECT * FROM devices) TO '/tmp/devices.csv' CSV HEADER;

-- Export rooms
COPY (SELECT * FROM rooms) TO '/tmp/rooms.csv' CSV HEADER;

-- Export room_members
COPY (SELECT * FROM room_members) TO '/tmp/room_members.csv' CSV HEADER;
```

### 2. Importar a Firestore

Usa el script de migración (crear script aparte si es necesario) o importa manualmente:

```typescript
// Example import script
import admin from "firebase-admin";
import * as fs from "fs";
import * as csv from "csv-parser";

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// Import devices
fs.createReadStream("devices.csv")
  .pipe(csv())
  .on("data", async (row) => {
    await db
      .collection("devices")
      .doc(row.id)
      .set({
        device_id: row.device_id,
        created_at: admin.firestore.Timestamp.fromDate(
          new Date(row.created_at),
        ),
      });
  });

// Similar para rooms y members...
```

## Testing

### Probar Conexión

```bash
cd api
npm run dev
```

El servidor debería iniciar sin errores si las credenciales son correctas.

### Probar Endpoints

```bash
# Register device
curl -X POST http://localhost:3000/api/devices \
  -H "Content-Type: application/json" \
  -d '{"deviceId": "550e8400-e29b-41d4-a716-446655440000"}'

# Create room
curl -X POST http://localhost:3000/api/rooms \
  -H "Content-Type: application/json" \
  -H "X-Device-ID: 550e8400-e29b-41d4-a716-446655440000" \
  -d '{"name": "Test Room", "maxMembers": 10, "scoreEditPolicy": "any"}'
```

## Troubleshooting

### Error: "PERMISSION_DENIED"

- Verifica que las Security Rules estén configuradas correctamente
- Asegúrate de que el device_id existe en la colección `devices`

### Error: "Invalid private key"

- Verifica que la clave privada tenga los saltos de línea `\n` correctos
- Asegúrate de que esté entre comillas dobles en el archivo `.env`

### Error: "Project not found"

- Verifica que el `FIREBASE_PROJECT_ID` sea correcto
- Asegúrate de que el proyecto esté habilitado en Firebase Console

### Firestore: "Missing or insufficient permissions"

- Revisa las Security Rules en Firestore Console
- Verifica que el Service Account tenga los permisos necesarios

## Monitoreo

- **Firebase Console**: Revisa el uso de Firestore y errores
- **Logs**: `firebase functions:log` (si usas Cloud Functions)
- **Backend Logs**: Los errores se imprimen en la consola del servidor Express

## Costos

Firebase Firestore tiene un plan gratuito (Spark Plan) con límites:

- 1 GB almacenamiento
- 50,000 lecturas/día
- 20,000 escrituras/día
- 20,000 eliminaciones/día

Para más información: https://firebase.google.com/pricing
