# import image node versi 18 alpine
FROM node:18-alpine

# Tentukan direktori kerja di dalam container
WORKDIR /usr/src/app

# Salin package.json untuk install library
COPY package*.json ./

# Install semua dependencies (library)
RUN npm install

# Salin semua file dari folder /app lokal ke dalam container
COPY . .

# Beritahu Docker aplikasi jalan di port 3000
EXPOSE 3000

# Perintah untuk menyalakan aplikasi
CMD ["node", "app.js"]