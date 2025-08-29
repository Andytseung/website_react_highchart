// DataReceiver.tsx
import React, { useEffect } from 'react';
import { filterData } from './DataValidator';
import { formatECMWFFilename ,processECMWFFileContent} from './ModelReader/ECMWFFileExtractor';
import { formatNCEPFilename, processNCEPFileContent } from './ModelReader/NCEPFileExtractor';
import { chartDataFormatter } from './ChartData'
import { chartData } from './ChartData'
import { resourceUsage } from 'process';
const fetchFile = async (url: string): Promise<string> => {
  // Replace with your proxy server base URL

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch file . Status: ${response.status}`);
  }

  const text = await response.text();
  return text;
};


interface DataReceiverProps {
  data: any[]; // 原始数据
  onValidFilenames: (filenames: string[]) => void; // 返回有效文件名的回调
  onInvalidData: (invalidItems: any[]) => void; // 返回无效数据的回调
  onChartData: (data: chartData) => void;
  onChartDataList: (data: chartData[]) => void;
  onTimestamp?: (data: string[][]) => void;
  onTargetedElement?: (data: any[][]) => void;
  para?: keyof chartData
}
export interface DataItem {
  timestamp: string;
  year: string;
  month: string;
  day: string;
  time: string;
  dayOfWeek: string;
  RF: string;
  TT: string;
  TD: string;
  RH: string;
  MSLP: string;
  TCC: string;
  TW: string;
  KI: string;
  CAPE?: string;
  WS?: string;
  WD?: string;
}
export interface rawDataItem {
  timestamp: string;
  RF?: string | null;
  TT?: string | null;
  TD?: string | null;
  RH?: string | null;
  MSLP?: string | null;
  TCC?: string | null;
  TW?: string | null;
  KI?: string | null;
  CAPE?: string | null;
  UComp?: string | null;
  VComp?: string | null;
}




const DataReceiver: React.FC<DataReceiverProps> = ({
  data,
  onValidFilenames,
  onInvalidData,
  onChartData,
  onChartDataList,
  onTimestamp,
  onTargetedElement,
  para
}) => {
  useEffect(() => {
    const fetchContents = async () => {
      const { validData, invalidData } = filterData(data);

      const filenames: string[] = [];

      const timestamp: string[][] = []
      const targetedData: any[][] = []
      const chartDataList: chartData[] = []

      for (const item of validData) {
        if (item.model === 'ECMWF') {
          const filename = formatECMWFFilename(item).exampleFilename
          const url =`http://wxsky1/~autop/ec_timeseries_0p1_text_10D/${filename}.txt`
          console.log('start fetching....',url);
          try {
          
          //if the problem of the CORS is solved, the code below can be used to replace the one with FastAPI
          // const response = await fetch(`${url}`)

          const response = await fetch(` http://127.0.0.1:8000/fetch/${url}`)
          const fileContent = await response.text()
          const displayData = processECMWFFileContent(fileContent)

          // console.log('File Content:', displayData); 
          const chartSettingData = chartDataFormatter(displayData)
          console.log('ChartData', chartSettingData)// Now this will be a string, not a Promise
          filenames.push(filename);
          // You may also want to process the fileContent if needed:
          // const processed = processNCEPFileContent(fileContent);
          onChartData(chartSettingData)
          chartDataList.push(chartSettingData)
          timestamp.push(chartSettingData.Timestamp)

          console.log(timestamp)
          if (para) {
            console.log(para, "is in component!")

            const targetedValue = chartSettingData[para];
            console.log(targetedValue, 'is ready to pass!')
            targetedData.push(targetedValue)
          }
          console.log('File Content:', fileContent); // Now this will be a string, not a Promise
          
} catch (error) {
  console.error('Fetch error:', error);
}
          filenames.push(filename);
        } else if (item.model === 'NCEP') {
          const filename = formatNCEPFilename(item).exampleFilename;

          // Await the content here:

          const url = `http://wxsky1/~autop/ncep_timeseries_text/${filename}.txt`
          console.log('start fetching....', url);
          //if the problem of the CORS is solved, the code below can be used to replace the one with FastAPI
          // const response = await fetch(`${url}`)
          const response = await fetch(` http://127.0.0.1:8000/fetch/${url}`)
          const fileContent = await response.text()
          const displayData = processNCEPFileContent(fileContent)

          // console.log('File Content:', displayData); 
          const chartSettingData = chartDataFormatter(displayData)
          console.log('ChartData', chartSettingData)// Now this will be a string, not a Promise
          filenames.push(filename);
          // You may also want to process the fileContent if needed:
          // const processed = processNCEPFileContent(fileContent);
          onChartData(chartSettingData)
          chartDataList.push(chartSettingData)
          timestamp.push(chartSettingData.Timestamp)

          console.log(timestamp)
          if (para) {
            console.log(para, "is in component!")

            const targetedValue = chartSettingData[para];
            console.log(targetedValue, 'is ready to pass!')
            targetedData.push(targetedValue)
          }
        } else {
          filenames.push(`${item.station}_${item.model}_${item.dateInput}_${item.time}.txt`);
        }
        
      }
      console.log(chartDataList.length, chartDataList)
      // Pass results to parent after async processing
      onValidFilenames(filenames);
      onInvalidData(invalidData.map(entry => entry.item));
      onChartDataList(chartDataList)
      console.log(timestamp.length, 'is passing back to main')
      if (onTimestamp) {
        onTimestamp(timestamp)
      }
      console.log('passed')
      if (onTargetedElement) {
        onTargetedElement(targetedData)
      }
    };

    fetchContents();
  }, [data, onValidFilenames, onInvalidData, onTimestamp, para, onChartDataList, onTargetedElement]);


  return <div />; 
};

export default DataReceiver;