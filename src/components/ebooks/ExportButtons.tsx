import React from 'react';
import { Download, FileSpreadsheet, FileText, Printer, } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ExportButtonsProps {
  books: any
}

const ExportButtons: React.FC<ExportButtonsProps> = ({ books }) => {
  const exportToCSV = () => {
    const csvData = books.map((book:any, index:any) => ({
      'SN': index + 1,
      'Title': book.name,
      'Author': book.author,
      'Category': book.category,
      'Price': book.free ? 'Free' : `${book.currency} ${book.price}`,
      'Rating': book.rating,
      'Downloads': book.downloads,
      'Pages': book.pages,
      'Format': book.format?.join(', ') || '',
      'Language': book.language,
      'Publisher': book.publisher,
      'ISBN': book.isbn || '',
      'Featured': book.featured ? 'Yes' : 'No',
      'Popular': book.popular ? 'Yes' : 'No',
      'Free': book.free ? 'Yes' : 'No',
      'Created Date': new Date(book.createdAt).toLocaleDateString(),
      'Last Updated': new Date(book.updatedAt).toLocaleDateString(),
    }));

    const ws = XLSX.utils.json_to_sheet(csvData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ebooks');
    
    // Generate Excel file
    XLSX.writeFile(wb, `ebooks_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportToCSVSimple = () => {
    const headers = [
      'SN', 'Title', 'Author', 'Category', 'Price', 'Rating', 
      'Downloads', 'Pages', 'Format', 'Status', 'Created Date'
    ];
    
    const csvContent = [
      headers.join(','),
      ...books.map((book:any, index:any) => [
        index + 1,
        `"${book.title}"`,
        `"${book.author}"`,
        `"${book.category}"`,
        book.free ? 'Free' : `${book.currency} ${book.price}`,
        book.rating,
        book.downloads,
        book.pages,
        `"${book.format?.join(', ') || ''}"`,
        book.featured ? 'Featured' : book.free ? 'Free' : 'Paid',
        new Date(book.createdAt).toISOString().split('T')[0]
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `ebooks_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    const jsonData = books.map((book:any) => ({
      ...book,
      imageUrl: book.image.url,
    }));
    
    const jsonString = JSON.stringify(jsonData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `ebooks_${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const printContent = `
        <html>
          <head>
            <title>Ebooks Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              table { border-collapse: collapse; width: 100%; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f5f5f5; font-weight: bold; }
              .header { text-align: center; margin-bottom: 30px; }
              .summary { margin: 20px 0; padding: 15px; background: #f9f9f9; border-radius: 5px; }
              @media print {
                @page { margin: 0.5in; }
                body { margin: 0; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Ebooks Report</h1>
              <p>Generated on ${new Date().toLocaleDateString()}</p>
              <p>Total Books: ${books.length}</p>
            </div>
            
            <div class="summary">
              <strong>Summary:</strong>
              <div>Featured: ${books.filter((b:any) => b.featured).length}</div>
              <div>Free: ${books.filter((b:any) => b.free).length}</div>
              <div>Total Downloads: ${books.reduce((sum:any, b:any) => sum + (b.downloads || 0), 0)}</div>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th>SN</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th>Downloads</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${books.map((book:any, index:any) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${book.title}</td>
                    <td>${book.author}</td>
                    <td>${book.category}</td>
                    <td>${book.free ? 'Free' : `${book.currency} ${book.price}`}</td>
                    <td>${book.rating.toFixed(1)}</td>
                    <td>${book.downloads || 0}</td>
                    <td>${book.featured ? 'Featured' : book.free ? 'Free' : 'Paid'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;
      
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative group">
        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export
        </button>
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 hidden group-hover:block z-50">
          <div className="py-1">
            <button
              onClick={exportToCSVSimple}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export as CSV
            </button>
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export as Excel
            </button>
            <button
              onClick={exportToJSON}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <FileText className="w-4 h-4" />
              Export as JSON
            </button>
            <div className="border-t border-gray-100">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Printer className="w-4 h-4" />
                Print Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportButtons;