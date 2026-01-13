
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { ManifestData } from '../types';
import { formatBytes } from '../utils/xmlParser';

interface DashboardProps {
  data: ManifestData;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#6366f1'];

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const chartData = Object.entries(data.fileTypes).map(([name, value]) => ({ name, value }));
  const sizeData = data.files
    .sort((a, b) => (b.size || 0) - (a.size || 0))
    .slice(0, 5)
    .map(f => ({ name: f.name.length > 20 ? f.name.substring(0, 20) + '...' : f.name, size: f.size }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Stat Cards */}
      <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
        <div className="text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Total Files</div>
        <div className="text-4xl font-bold text-white">{data.files.length}</div>
      </div>
      
      <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
        <div className="text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Storage Used</div>
        <div className="text-4xl font-bold text-blue-400">{formatBytes(data.totalSize)}</div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
        <div className="text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Formats</div>
        <div className="text-4xl font-bold text-purple-400">{Object.keys(data.fileTypes).length}</div>
      </div>

      {/* File Types Chart */}
      <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl lg:col-span-1 min-h-[300px]">
        <h3 className="text-lg font-semibold mb-4 text-zinc-300">File Type Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', color: '#fff' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Files by Size Chart */}
      <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl lg:col-span-2 min-h-[300px]">
        <h3 className="text-lg font-semibold mb-4 text-zinc-300">Largest Files (Bytes)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sizeData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
              <XAxis type="number" stroke="#a1a1aa" fontSize={12} tickFormatter={(val) => formatBytes(val)} />
              <YAxis dataKey="name" type="category" stroke="#a1a1aa" fontSize={10} width={120} />
              <Tooltip 
                cursor={{ fill: '#27272a' }}
                formatter={(value: number) => formatBytes(value)}
                contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', color: '#fff' }}
              />
              <Bar dataKey="size" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
