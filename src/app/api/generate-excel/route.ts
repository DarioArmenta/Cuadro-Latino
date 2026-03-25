import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { readFile, unlink } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Generate unique filename
    const fileId = crypto.randomBytes(8).toString('hex');
    const outputPath = path.join(process.cwd(), 'download', `cuadrado_latino_${fileId}.xlsx`);
    
    // Escape JSON for command line
    const jsonData = JSON.stringify(data);
    
    // Run Python script
    const scriptPath = path.join(process.cwd(), 'scripts', 'generate_excel.py');
    const { stdout, stderr } = await execAsync(
      `python3 "${scriptPath}" "${outputPath}" '${jsonData}'`,
      { timeout: 30000 }
    );
    
    // Check result
    const result = JSON.parse(stdout);
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
    
    // Read file
    const fileBuffer = await readFile(outputPath);
    
    // Clean up
    await unlink(outputPath).catch(() => {});
    
    // Return file
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="cuadrado_latino_${data.k}x${data.k}_r${data.r}.xlsx"`,
      },
    });
    
  } catch (error) {
    console.error('Excel generation error:', error);
    return NextResponse.json(
      { error: 'Error al generar el archivo Excel' },
      { status: 500 }
    );
  }
}
