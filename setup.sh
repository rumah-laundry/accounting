#!/bin/bash

echo "🚀 Setting up Rumah Laundry Accounting..."
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📄 Creating .env.local from template..."
    cp .env.example .env.local
    echo "⚠️  Please edit .env.local and fill in your database credentials!"
    echo ""
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if MySQL is running
echo ""
echo "🔍 Checking MySQL connection..."
if mysql -u root -e "SELECT 1" >/dev/null 2>&1; then
    echo "✅ MySQL is running"
    echo ""
    read -p "🗄️  Do you want to run database migrations? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Running migrations..."
        mysql -u root < database/migrations/001_initial_schema.sql
        echo "✅ Database setup complete!"
    fi
else
    echo "⚠️  MySQL is not running or credentials are incorrect"
    echo "Please start MySQL and run migrations manually:"
    echo "  mysql -u root -p < database/migrations/001_initial_schema.sql"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "  1. Edit .env.local with your database credentials"
echo "  2. Run: npm run dev"
echo "  3. Open: http://localhost:3000"
echo ""
