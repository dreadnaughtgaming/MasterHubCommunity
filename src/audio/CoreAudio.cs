using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
namespace MasterHubCommunity {
 [ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class DeviceEnumerator {}
 [ComImport,Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IDevices {
  [PreserveSig] int EnumAudioEndpoints(int flow,uint mask,out ICollection devices);
  [PreserveSig] int GetDefaultAudioEndpoint(int flow,int role,out IDevice device);
 }
 [ComImport,Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface ICollection {
  [PreserveSig] int GetCount(out uint count); [PreserveSig] int Item(uint index,out IDevice device);
 }
 [ComImport,Guid("D666063F-1587-4E43-81F1-B948E807363F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IDevice {
  [PreserveSig] int Activate(ref Guid iid,uint context,IntPtr parameters,[MarshalAs(UnmanagedType.IUnknown)] out object value);
  [PreserveSig] int OpenPropertyStore(uint access,out IntPtr properties);
  [PreserveSig] int GetId([MarshalAs(UnmanagedType.LPWStr)] out string id);
 }
 [ComImport,Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IManager {
  [PreserveSig] int GetAudioSessionControl(ref Guid id,uint flags,out IntPtr value);
  [PreserveSig] int GetSimpleAudioVolume(ref Guid id,uint flags,out IntPtr value);
  [PreserveSig] int GetSessionEnumerator(out ISessions sessions);
 }
 [ComImport,Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface ISessions {
  [PreserveSig] int GetCount(out int count); [PreserveSig] int GetSession(int index,out IControl control);
 }
 [ComImport,Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IControl {
  [PreserveSig] int GetState(out int state);
  [PreserveSig] int GetDisplayName([MarshalAs(UnmanagedType.LPWStr)] out string value);
  [PreserveSig] int SetDisplayName([MarshalAs(UnmanagedType.LPWStr)] string value,ref Guid context);
  [PreserveSig] int GetIconPath([MarshalAs(UnmanagedType.LPWStr)] out string value);
  [PreserveSig] int SetIconPath([MarshalAs(UnmanagedType.LPWStr)] string value,ref Guid context);
  [PreserveSig] int GetGroupingParam(out Guid value); [PreserveSig] int SetGroupingParam(ref Guid value,ref Guid context);
  [PreserveSig] int RegisterAudioSessionNotification(IntPtr value); [PreserveSig] int UnregisterAudioSessionNotification(IntPtr value);
  [PreserveSig] int GetSessionIdentifier([MarshalAs(UnmanagedType.LPWStr)] out string value);
  [PreserveSig] int GetSessionInstanceIdentifier([MarshalAs(UnmanagedType.LPWStr)] out string value);
  [PreserveSig] int GetProcessId(out uint pid);
 }
 [ComImport,Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IVolume {
  [PreserveSig] int SetMasterVolume(float level,ref Guid context); [PreserveSig] int GetMasterVolume(out float level);
  [PreserveSig] int SetMute([MarshalAs(UnmanagedType.Bool)] bool muted,ref Guid context); [PreserveSig] int GetMute([MarshalAs(UnmanagedType.Bool)] out bool muted);
 }
 [ComImport,Guid("5CDF2C82-841E-4546-9722-0CF74078229A"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IEndpoint {
  [PreserveSig] int RegisterControlChangeNotify(IntPtr value); [PreserveSig] int UnregisterControlChangeNotify(IntPtr value);
  [PreserveSig] int GetChannelCount(out uint count); [PreserveSig] int SetMasterVolumeLevel(float level,ref Guid context);
  [PreserveSig] int SetMasterVolumeLevelScalar(float level,ref Guid context); [PreserveSig] int GetMasterVolumeLevel(out float level);
  [PreserveSig] int GetMasterVolumeLevelScalar(out float level); [PreserveSig] int SetChannelVolumeLevel(uint channel,float level,ref Guid context);
  [PreserveSig] int SetChannelVolumeLevelScalar(uint channel,float level,ref Guid context); [PreserveSig] int GetChannelVolumeLevel(uint channel,out float level);
  [PreserveSig] int GetChannelVolumeLevelScalar(uint channel,out float level); [PreserveSig] int SetMute([MarshalAs(UnmanagedType.Bool)] bool muted,ref Guid context);
  [PreserveSig] int GetMute([MarshalAs(UnmanagedType.Bool)] out bool muted);
 }
 public class AudioRow {public string name;public uint processId;public double volume;public int mute;public string device;public string session;}
 public static class Audio {
  static void Check(int hr){Marshal.ThrowExceptionForHR(hr);}
  static void Release(object o){if(o!=null&&Marshal.IsComObject(o))Marshal.ReleaseComObject(o);}
  static object Activate(IDevice device,Type type){Guid iid=type.GUID;object o;Check(device.Activate(ref iid,23,IntPtr.Zero,out o));return o;}
  static readonly Guid EventContext=new Guid("e7b5c2a8-618b-4dd2-9829-7ea8dbd1c849");
  static AudioRow SystemVolume(IDevices devices,float? level){IDevice device=null;object endpoint=null;try{Check(devices.GetDefaultAudioEndpoint(0,0,out device));endpoint=Activate(device,typeof(IEndpoint));var v=(IEndpoint)endpoint;Guid context=EventContext;if(level.HasValue)Check(v.SetMasterVolumeLevelScalar(level.Value,ref context));float current;bool muted;Check(v.GetMasterVolumeLevelScalar(out current));Check(v.GetMute(out muted));string id;Check(device.GetId(out id));return new AudioRow{name="System",processId=0,volume=Math.Round(current*100,2),mute=muted?1:0,device=id,session="system"};}finally{Release(endpoint);Release(device);}}
  public static AudioRow[] List(){var rows=new List<AudioRow>();Visit(null,null,rows);return rows.ToArray();}
  public static int Set(string executable,double percent){if(double.IsNaN(percent)||double.IsInfinity(percent)||percent<0||percent>100)throw new ArgumentException("Invalid volume");if(executable!="system"&&(String.IsNullOrEmpty(executable)||executable.Length>260||!executable.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)||executable.IndexOfAny(new char[]{'\\','/',':','*','?','\"','<','>','|'})>=0))throw new ArgumentException("Invalid executable");return Visit(executable,(float)(percent/100),null);}
  static int Visit(string executable,float? level,List<AudioRow> rows){IDevices devices=null;ICollection collection=null;int changed=0;try{devices=(IDevices)new DeviceEnumerator();if(executable=="system"){SystemVolume(devices,level);return 1;}if(rows!=null){try{rows.Add(SystemVolume(devices,null));}catch(COMException){}}
   Check(devices.EnumAudioEndpoints(0,1,out collection));uint count;Check(collection.GetCount(out count));for(uint i=0;i<count;i++){IDevice device=null;object manager=null;ISessions sessions=null;try{Check(collection.Item(i,out device));string deviceId;Check(device.GetId(out deviceId));manager=Activate(device,typeof(IManager));Check(((IManager)manager).GetSessionEnumerator(out sessions));int n;Check(sessions.GetCount(out n));for(int j=0;j<n;j++){IControl control=null;try{Check(sessions.GetSession(j,out control));uint pid;int state;Check(control.GetState(out state));if(state==2)continue;Check(control.GetProcessId(out pid));if(pid==0)continue;string name;try{using(var p=Process.GetProcessById((int)pid)){name=p.ProcessName+".exe";}}catch(ArgumentException){continue;}catch(System.ComponentModel.Win32Exception){continue;}
    if(executable!=null&&!String.Equals(executable,name,StringComparison.OrdinalIgnoreCase))continue;
    var volume=(IVolume)control;Guid context=EventContext;if(level.HasValue){Check(volume.SetMasterVolume(level.Value,ref context));changed++;}
    if(rows!=null){float v;bool mute;string session;Check(volume.GetMasterVolume(out v));Check(volume.GetMute(out mute));Check(control.GetSessionInstanceIdentifier(out session));rows.Add(new AudioRow{name=name,processId=pid,volume=Math.Round(v*100,2),mute=mute?1:0,device=deviceId,session=session});}
   }finally{Release(control);}}}finally{Release(sessions);Release(manager);Release(device);}}
   return changed;
  }finally{Release(collection);Release(devices);}}
 }
}
