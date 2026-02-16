package work.arsnotria.taskflow;

import java.util.Date;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeInfo.Id;

@JsonAutoDetect(getterVisibility = JsonAutoDetect.Visibility.NONE, isGetterVisibility = JsonAutoDetect.Visibility.NONE)
@JsonTypeInfo(use = Id.NAME)
public abstract class NodeBase {
	
	@JsonProperty("explanation")
	private String explanation;
	
	@JsonProperty("finished")
	private boolean finished = false;
	
	@JsonProperty("planning")
	private boolean planning = false;
	
	@JsonProperty("startDate")
	@JsonFormat(pattern = "yyyy/MM/dd HH:mm", timezone = "Asia/Tokyo")
	private Date startDate;
	
	@JsonProperty("endDate")
	@JsonFormat(pattern = "yyyy/MM/dd HH:mm", timezone = "Asia/Tokyo")
	private Date endDate;

	@JsonProperty("datetype")
	private int dateType = DATE_SCHEDULE;
	

	public static int DATE_SCHEDULE = 0;
	public static int DATE_DEADLINE = 1;
	
	public NodeBase() {
		nodeId = counter.addAndGet(1);
	}
	
	@JsonCreator
	public NodeBase(@JsonProperty("id") int id) {
		nodeId = id;
	}
	
	/**
	 * このノードがleafかどうか（=子ノードを持つか）を返す
	 * @return
	 */
	@JsonProperty("leaf")
	public abstract boolean isLeaf();
	
	/**
	 * このノードがrootかどうか（=親ノードを持つか）を返す
	 * @return
	 */
	public abstract boolean isRoot();
	
	/**
	 * 
	 * @param n 追加するノード
	 * @return ノードの追加が成功したか
	 */
	public abstract boolean addChild(NodeBase n);
	public abstract List<NodeBase> getChilds();
	
	
	public abstract boolean setParent(NodeBase n);
	public abstract NodeBase getParent();
	
	public abstract String getTitle();
	public abstract boolean setTitle(String title);
	
	public boolean isFinished() {
		return finished;
	}

	public void setFinished(boolean finished) {
		this.finished = finished;
	}

	public boolean isPlanning() {
		return planning;
	}

	public void setPlanning(boolean planning) {
		this.planning = planning;
	}
	
    // Figureクラスを継承したクラスのインスタンスで一意の番号(インスタンス番号)
    // とする為、クラスフィールドにする。
    private static final AtomicInteger counter = new AtomicInteger(0);

    // 個々のインスタンスの番号
    @JsonProperty("id")
    private final int nodeId;

    public int getNodeId() {
        return this.nodeId;
    }

	public int getDateType() {
		return dateType;
	}

	public void setDateType(int dateType) {
		this.dateType = dateType;
	}
	
	public String getExplanation() {
		return explanation;
	}

	public void setExplanation(String explanation) {
		this.explanation = explanation;
	}

	public Date getStartDate() {
		return startDate;
	}

	public void setStartDate(Date startDate) {
		this.startDate = startDate;
	}

	public Date getEndDate() {
		return endDate;
	}

	public void setEndDate(Date endDate) {
		this.endDate = endDate;
	}
}