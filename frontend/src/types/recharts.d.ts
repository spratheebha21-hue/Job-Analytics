// Extend recharts types to allow custom label props
import 'recharts';

declare module 'recharts' {
  interface PieLabelRenderProps {
    [key: string]: unknown;
  }
}
