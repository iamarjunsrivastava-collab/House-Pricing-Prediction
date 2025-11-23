import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, BarChart3, ScatterChart as ScatterIcon } from 'lucide-react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

interface DataPoint {
  [key: string]: string | number;
}

export function FileUploadVisualization() {
  const [data, setData] = useState<DataPoint[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [xAxis, setXAxis] = useState<string>('');
  const [yAxis, setYAxis] = useState<string>('');
  const [histogramColumn, setHistogramColumn] = useState<string>('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const binaryStr = event.target?.result;
        const workbook = XLSX.read(binaryStr, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as DataPoint[];

        if (jsonData.length > 0) {
          const cols = Object.keys(jsonData[0]);
          setColumns(cols);
          setData(jsonData);
          
          // Auto-select first two numeric columns
          const numericCols = cols.filter(col => 
            typeof jsonData[0][col] === 'number'
          );
          if (numericCols.length >= 2) {
            setXAxis(numericCols[0]);
            setYAxis(numericCols[1]);
            setHistogramColumn(numericCols[0]);
          } else if (numericCols.length === 1) {
            setHistogramColumn(numericCols[0]);
          }
        }
      } catch (error) {
        console.error('Error reading file:', error);
        alert('Error reading file. Please ensure it is a valid Excel file.');
      }
    };

    reader.readAsBinaryString(file);
  };

  const getHistogramData = () => {
    if (!histogramColumn || data.length === 0) return [];

    const values = data
      .map(d => Number(d[histogramColumn]))
      .filter(v => !isNaN(v))
      .sort((a, b) => a - b);

    if (values.length === 0) return [];

    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = Math.min(20, Math.ceil(Math.sqrt(values.length)));
    const binSize = (max - min) / binCount;

    const bins: { range: string; count: number; start: number }[] = [];
    for (let i = 0; i < binCount; i++) {
      const start = min + i * binSize;
      const end = start + binSize;
      const count = values.filter(v => v >= start && (i === binCount - 1 ? v <= end : v < end)).length;
      bins.push({
        range: `${start.toFixed(0)}-${end.toFixed(0)}`,
        count,
        start,
      });
    }

    return bins;
  };

  const numericColumns = columns.filter(col => 
    data.length > 0 && typeof data[0][col] === 'number'
  );

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-100 rounded-lg">
          <FileSpreadsheet className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Data Visualization</h2>
          <p className="text-sm text-gray-600">Upload Excel file to visualize your data</p>
        </div>
      </div>

      {/* File Upload */}
      <div className="mb-8">
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-12 h-12 text-gray-400 mb-3" />
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">Excel files (.xlsx, .xls)</p>
            {fileName && (
              <p className="mt-2 text-sm font-medium text-purple-600">
                Loaded: {fileName}
              </p>
            )}
          </div>
          <input
            type="file"
            className="hidden"
            accept=".xlsx,.xls"
            onChange={handleFileUpload}
          />
        </label>
      </div>

      {data.length > 0 && (
        <>
          {/* Data Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Rows</p>
              <p className="text-3xl font-bold text-blue-600">{data.length}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Columns</p>
              <p className="text-3xl font-bold text-green-600">{columns.length}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-5">
              <p className="text-sm font-medium text-gray-600 mb-1">Numeric Columns</p>
              <p className="text-3xl font-bold text-purple-600">{numericColumns.length}</p>
            </div>
          </div>

          {/* Scatter Plot */}
          {numericColumns.length >= 2 && (
            <div className="mb-8 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <ScatterIcon className="w-5 h-5 text-orange-600" />
                <h3 className="text-lg font-semibold text-gray-800">Scatter Plot</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    X-Axis
                  </label>
                  <select
                    value={xAxis}
                    onChange={(e) => setXAxis(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    {numericColumns.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Y-Axis
                  </label>
                  <select
                    value={yAxis}
                    onChange={(e) => setYAxis(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    {numericColumns.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
              </div>

              {xAxis && yAxis && (
                <ResponsiveContainer width="100%" height={400}>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey={xAxis}
                      name={xAxis}
                      label={{ value: xAxis, position: 'insideBottom', offset: -10 }}
                    />
                    <YAxis
                      type="number"
                      dataKey={yAxis}
                      name={yAxis}
                      label={{ value: yAxis, angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Legend />
                    <Scatter
                      name={`${xAxis} vs ${yAxis}`}
                      data={data}
                      fill="#f97316"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              )}
            </div>
          )}

          {/* Histogram */}
          {numericColumns.length > 0 && (
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">Histogram</h3>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Column
                </label>
                <select
                  value={histogramColumn}
                  onChange={(e) => setHistogramColumn(e.target.value)}
                  className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {numericColumns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              {histogramColumn && (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={getHistogramData()} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="range"
                      label={{ value: histogramColumn, position: 'insideBottom', offset: -10 }}
                    />
                    <YAxis label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="count"
                      fill="#3b82f6"
                      name="Frequency"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          )}

          {/* Data Preview */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Data Preview</h3>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {columns.map(col => (
                      <th key={col} className="px-4 py-3 text-left font-semibold text-gray-700 border-b">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 10).map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 border-b">
                      {columns.map(col => (
                        <td key={col} className="px-4 py-3 text-gray-700">
                          {String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.length > 10 && (
              <p className="text-sm text-gray-500 mt-2 text-center">
                Showing 10 of {data.length} rows
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
