# Use official lightweight Node.js 18 image (Alpine = small size)
FROM node:18-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package files first → better caching when rebuilding
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of your application code
COPY . .

# Expose the port your app listens on (required by assignment)
EXPOSE 8080

# Command to run your application
CMD ["node", "server.js"]