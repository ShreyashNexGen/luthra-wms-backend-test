FROM node:20-alpine as build

WORKDIR /usr/local/app

# Copy application code to working directory
COPY package*.json .
COPY . .

# Download dependencies
RUN npm install --legacy-peer-deps

# Generate build artifacts
RUN npm run build

# Ensure logs directory exists for Winston file transport
RUN mkdir -p logs

# Expose port and begin application
EXPOSE 10000

CMD ["node", "dist/apps/api/main.js"]