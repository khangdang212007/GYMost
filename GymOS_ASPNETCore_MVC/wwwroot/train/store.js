// Dữ liệu tập luyện lưu trên thiết bị (localStorage), tách riêng theo từng tài khoản đăng nhập
// để nhiều nhân viên dùng chung một máy không bị lẫn nhật ký. Gọi bind() sau khi đăng nhập / đăng xuất.
const TrainStore={uid:null,
  bind(uid){
    this.uid=uid;const ns=uid||'anon',k=n=>`gymos.${ns}.${n}`;
    BackupModel.ns=ns;
    SettingsModel.use(k('cfg'));
    ExerciseModel.useCustom(k('myex'));
    WorkoutPlanModel.use(k('myplans'));
    LogModel.use(k('log'));
    PlanStateModel.use(k('plans'));
    RestController.useMute(k('mute'));
  },
  reload(){this.bind(this.uid);}, // nạp lại sau khi nhập bản sao lưu
};
