# Guía de Deploy - Calculadora Cuadrado Latino

## Opción 1: Vercel (Recomendado - Más Fácil)

### Pasos:
1. Sube tu código a GitHub
2. Ve a [vercel.com](https://vercel.com) e inicia sesión
3. Clic en "Add New" → "Project"
4. Importa tu repositorio de GitHub
5. Vercel detectará automáticamente que es Next.js
6. Clic en "Deploy"

### Nota para Python:
Vercel soporta Python automáticamente. El archivo `scripts/generate_excel.py` funcionará.

---

## Opción 2: Docker

### Build de la imagen:
```bash
docker build -t cuadrado-latino .
```

### Ejecutar el contenedor:
```bash
docker run -p 3000:3000 cuadrado-latino
```

### Con Docker Compose:
```bash
docker-compose up -d
```

---

## Opción 3: Servidor VPS/Cloud

### 1. Instalar dependencias en el servidor:
```bash
# Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Python y openpyxl
sudo apt-get install -y python3 python3-pip
pip3 install openpyxl --break-system-packages
```

### 2. Clonar y build:
```bash
git clone <tu-repo>
cd <tu-repo>
npm install
npm run build
```

### 3. Ejecutar con PM2 (producción):
```bash
npm install -g pm2
pm2 start npm --name "cuadrado-latino" -- start
pm2 save
pm2 startup
```

### 4. Configurar Nginx como proxy inverso:
```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Variables de Entorno

No se requieren variables de entorno para funcionamiento básico.

Opcionalmente puedes crear un archivo `.env` con:
```
# Puerto (default: 3000)
PORT=3000
```
